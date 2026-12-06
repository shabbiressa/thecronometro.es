'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Award,
  BellOff,
  Check,
  Copy,
  Download,
  Flag,
  Maximize2,
  Minimize2,
  Pause,
  Play,
  RotateCcw,
  SkipForward,
  TrendingDown,
  Volume2,
  VolumeX,
} from 'lucide-react';
import type { ToolMode } from '@/lib/i18n/routes';
import type { Dictionary } from '@/lib/i18n/types';
import { playCompletionChime, playSoftClick } from '@/lib/audio/beep';
import { PWAInstallButton } from '@/components/pwa/PwaManager';

interface LapEntry {
  id: number;
  splitMs: number;
  totalMs: number;
}

type ClockStatus = 'idle' | 'running' | 'paused' | 'finished';
type PomodoroPhase = 'focus' | 'shortBreak' | 'longBreak';
type StudyPresetKey = '25_5' | '50_10' | '90_20';

interface PersistedStopwatch {
  status: ClockStatus;
  accumulatedMs: number;
  startEpochMs: number | null;
  laps: LapEntry[];
}

interface PersistedCountdown {
  status: ClockStatus;
  durationMs: number;
  remainingMs: number;
  targetEpochMs: number | null;
  eventLabel?: string;
  phase?: PomodoroPhase;
  cycleIndex?: number;
  autoNext?: boolean;
  studyPreset?: StudyPresetKey;
  studyPhase?: 'focus' | 'break';
}

interface ChronographSuiteProps {
  mode: ToolMode;
  toolLabels: Dictionary['tool'];
  pwaLabels: {
    installApp: string;
    installIosTitle: string;
    installIosStep1: string;
    installIosStep2: string;
    close: string;
    offlineBadge: string;
  };
  siteBrand: string;
}

const TIMER_PRESETS_MIN = [1, 5, 10, 25, 45, 60];
const STUDY_CONFIGS: Record<StudyPresetKey, { focusMin: number; breakMin: number }> = {
  '25_5': { focusMin: 25, breakMin: 5 },
  '50_10': { focusMin: 50, breakMin: 10 },
  '90_20': { focusMin: 90, breakMin: 20 },
};

const POMODORO_MINUTES: Record<PomodoroPhase, number> = {
  focus: 25,
  shortBreak: 5,
  longBreak: 15,
};

function getTodayKey(): string {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

function pad2(n: number): string {
  return String(Math.floor(n)).padStart(2, '0');
}

function formatStopwatchParts(ms: number): { main: string; centis: string } {
  const safe = Math.max(0, Math.floor(ms));
  const totalCentis = Math.floor(safe / 10);
  const centis = totalCentis % 100;
  const totalSeconds = Math.floor(totalCentis / 100);
  const secs = totalSeconds % 60;
  const totalMinutes = Math.floor(totalSeconds / 60);
  const mins = totalMinutes % 60;
  const hours = Math.floor(totalMinutes / 60);
  return {
    main: `${pad2(hours)}:${pad2(mins)}:${pad2(secs)}`,
    centis: pad2(centis),
  };
}

function formatCountdownMain(ms: number): string {
  const safe = Math.max(0, Math.ceil(ms / 1000));
  const secs = safe % 60;
  const totalMinutes = Math.floor(safe / 60);
  const mins = totalMinutes % 60;
  const hours = Math.floor(totalMinutes / 60);
  if (hours > 0) {
    return `${pad2(hours)}:${pad2(mins)}:${pad2(secs)}`;
  }
  return `${pad2(mins)}:${pad2(secs)}`;
}

function formatDurationCsv(ms: number): string {
  const p = formatStopwatchParts(ms);
  return `${p.main}.${p.centis}`;
}

function getDefaultDurationMs(mode: ToolMode): number {
  if (mode === 'countdown') return 5 * 60 * 1000;
  return 25 * 60 * 1000;
}

export function ChronographSuite({
  mode,
  toolLabels,
  pwaLabels,
  siteBrand,
}: ChronographSuiteProps) {
  const isStopwatchMode = mode === 'stopwatch' || mode === 'big' || mode === 'digital';
  const defaultDuration = getDefaultDurationMs(mode);

  const [status, setStatus] = useState<ClockStatus>('idle');
  const [elapsedMs, setElapsedMs] = useState<number>(0);
  const [laps, setLaps] = useState<LapEntry[]>([]);

  const [durationMs, setDurationMs] = useState<number>(defaultDuration);
  const [remainingMs, setRemainingMs] = useState<number>(defaultDuration);
  const [eventLabel, setEventLabel] = useState<string>('');
  const [customHours, setCustomHours] = useState<string>('0');
  const [customMinutes, setCustomMinutes] = useState<string>(mode === 'countdown' ? '5' : '25');
  const [customSeconds, setCustomSeconds] = useState<string>('0');

  const [pomodoroPhase, setPomodoroPhase] = useState<PomodoroPhase>('focus');
  const [cycleIndex, setCycleIndex] = useState<number>(1);
  const [completedPomodoros, setCompletedPomodoros] = useState<number>(0);
  const [autoNext, setAutoNext] = useState<boolean>(false);

  const [studyPreset, setStudyPreset] = useState<StudyPresetKey>('25_5');
  const [studyPhase, setStudyPhase] = useState<'focus' | 'break'>('focus');
  const [studyMinutesToday, setStudyMinutesToday] = useState<number>(0);

  const [soundEnabled, setSoundEnabled] = useState<boolean>(true);
  const [isFullscreen, setIsFullscreen] = useState<boolean>(false);
  const [copiedState, setCopiedState] = useState<boolean>(false);
  const [wakeLockOn, setWakeLockOn] = useState<boolean>(false);
  const [announcement, setAnnouncement] = useState<string>('');

  const stageRef = useRef<HTMLDivElement | null>(null);
  const rafRef = useRef<number | null>(null);
  const accumulatedRef = useRef<number>(0);
  const startPerfRef = useRef<number | null>(null);
  const startEpochRef = useRef<number | null>(null);
  const targetPerfRef = useRef<number | null>(null);
  const targetEpochRef = useRef<number | null>(null);
  const wakeLockRef = useRef<{ release: () => Promise<void> } | null>(null);
  const baseTitleRef = useRef<string>('');
  const hydratedRef = useRef<boolean>(false);

  const storageKey = `tc_state_${mode}`;
  const dailyStatsKey = `tc_daily_${mode}_${getTodayKey()}`;

  // Capture base document title
  useEffect(() => {
    baseTitleRef.current = document.title;
    return () => {
      if (baseTitleRef.current) {
        document.title = baseTitleRef.current;
      }
    };
  }, []);

  // Release Wake Lock cleanly
  const releaseWakeLock = useCallback(() => {
    if (wakeLockRef.current) {
      const sentinel = wakeLockRef.current;
      wakeLockRef.current = null;
      sentinel
        .release()
        .then(() => setWakeLockOn(false))
        .catch(() => setWakeLockOn(false));
    }
  }, []);

  const requestWakeLock = useCallback(async () => {
    if (typeof navigator === 'undefined' || !('wakeLock' in navigator)) return;
    try {
      const sentinel = await (
        navigator as unknown as {
          wakeLock: { request: (type: 'screen') => Promise<{ release: () => Promise<void> }> };
        }
      ).wakeLock.request('screen');
      wakeLockRef.current = sentinel;
      setWakeLockOn(true);
    } catch {
      // wakeLock not granted; keep state unchanged
    }
  }, []);

  // Hydrate persisted clock state & sound preference after mount (prevents hydration mismatch)
  useEffect(() => {
    let cancelled = false;
    queueMicrotask(() => {
      if (cancelled) return;
      try {
        const savedSound = localStorage.getItem('tc_sound');
        if (savedSound === 'off') setSoundEnabled(false);

        const rawDaily = localStorage.getItem(dailyStatsKey);
        if (rawDaily) {
          const parsed = Number(rawDaily);
          if (!Number.isNaN(parsed) && parsed >= 0) {
            if (mode === 'pomodoro') setCompletedPomodoros(parsed);
            if (mode === 'study') setStudyMinutesToday(parsed);
          }
        }

        const raw = localStorage.getItem(storageKey);
        if (raw) {
          if (isStopwatchMode) {
            const saved = JSON.parse(raw) as PersistedStopwatch;
            setLaps(Array.isArray(saved.laps) ? saved.laps : []);
            if (saved.status === 'running' && saved.startEpochMs) {
              const total = saved.accumulatedMs + Math.max(0, Date.now() - saved.startEpochMs);
              accumulatedRef.current = total;
              startPerfRef.current = performance.now();
              startEpochRef.current = Date.now();
              setElapsedMs(total);
              setStatus('running');
            } else if (saved.status === 'paused') {
              accumulatedRef.current = saved.accumulatedMs || 0;
              setElapsedMs(saved.accumulatedMs || 0);
              setStatus('paused');
            }
          } else {
            const saved = JSON.parse(raw) as PersistedCountdown;
            if (saved.durationMs > 0) setDurationMs(saved.durationMs);
            if (saved.eventLabel) setEventLabel(saved.eventLabel);
            if (saved.phase) setPomodoroPhase(saved.phase);
            if (saved.cycleIndex) setCycleIndex(saved.cycleIndex);
            if (typeof saved.autoNext === 'boolean') setAutoNext(saved.autoNext);
            if (saved.studyPreset) setStudyPreset(saved.studyPreset);
            if (saved.studyPhase) setStudyPhase(saved.studyPhase);

            if (saved.status === 'running' && saved.targetEpochMs) {
              const rem = saved.targetEpochMs - Date.now();
              if (rem > 0) {
                targetPerfRef.current = performance.now() + rem;
                targetEpochRef.current = saved.targetEpochMs;
                setRemainingMs(rem);
                setStatus('running');
              } else {
                setRemainingMs(0);
                setStatus('finished');
              }
            } else if (saved.status === 'paused') {
              setRemainingMs(saved.remainingMs);
              setStatus('paused');
            } else if (saved.status === 'finished') {
              setRemainingMs(0);
              setStatus('finished');
            } else if (saved.durationMs > 0) {
              setRemainingMs(saved.durationMs);
            }
          }
        }
      } catch {
        // ignore corrupted storage
      }
      hydratedRef.current = true;
    });
    return () => {
      cancelled = true;
    };
  }, [dailyStatsKey, isStopwatchMode, mode, storageKey]);

  const persistStopwatch = useCallback(
    (nextStatus: ClockStatus, nextAccumulated: number, nextStartEpoch: number | null, nextLaps: LapEntry[]) => {
      try {
        const payload: PersistedStopwatch = {
          status: nextStatus,
          accumulatedMs: nextAccumulated,
          startEpochMs: nextStartEpoch,
          laps: nextLaps,
        };
        localStorage.setItem(storageKey, JSON.stringify(payload));
      } catch {
        // ignore
      }
    },
    [storageKey]
  );

  const persistCountdown = useCallback(
    (patch: Partial<PersistedCountdown>) => {
      try {
        const payload: PersistedCountdown = {
          status,
          durationMs,
          remainingMs,
          targetEpochMs: targetEpochRef.current,
          eventLabel,
          phase: pomodoroPhase,
          cycleIndex,
          autoNext,
          studyPreset,
          studyPhase,
          ...patch,
        };
        localStorage.setItem(storageKey, JSON.stringify(payload));
      } catch {
        // ignore
      }
    },
    [
      autoNext,
      cycleIndex,
      durationMs,
      eventLabel,
      pomodoroPhase,
      remainingMs,
      status,
      storageKey,
      studyPhase,
      studyPreset,
    ]
  );

  const handleCountdownComplete = useCallback(() => {
    targetPerfRef.current = null;
    targetEpochRef.current = null;
    setRemainingMs(0);
    setStatus('finished');
    setAnnouncement(toolLabels.alarmFinished);
    if (soundEnabled) {
      playCompletionChime();
    }

    if (mode === 'pomodoro') {
      if (pomodoroPhase === 'focus') {
        const nextCount = completedPomodoros + 1;
        setCompletedPomodoros(nextCount);
        try {
          localStorage.setItem(dailyStatsKey, String(nextCount));
        } catch {
          // ignore
        }
        const nextPhase: PomodoroPhase = cycleIndex >= 4 ? 'longBreak' : 'shortBreak';
        const nextMs = POMODORO_MINUTES[nextPhase] * 60 * 1000;
        if (autoNext) {
          setPomodoroPhase(nextPhase);
          setDurationMs(nextMs);
          setRemainingMs(nextMs);
          targetPerfRef.current = performance.now() + nextMs;
          targetEpochRef.current = Date.now() + nextMs;
          setStatus('running');
          persistCountdown({
            status: 'running',
            phase: nextPhase,
            durationMs: nextMs,
            remainingMs: nextMs,
            targetEpochMs: targetEpochRef.current,
          });
          return;
        }
      } else {
        const nextCycle = pomodoroPhase === 'longBreak' ? 1 : cycleIndex + 1;
        const nextMs = POMODORO_MINUTES.focus * 60 * 1000;
        if (autoNext) {
          setCycleIndex(nextCycle);
          setPomodoroPhase('focus');
          setDurationMs(nextMs);
          setRemainingMs(nextMs);
          targetPerfRef.current = performance.now() + nextMs;
          targetEpochRef.current = Date.now() + nextMs;
          setStatus('running');
          persistCountdown({
            status: 'running',
            phase: 'focus',
            cycleIndex: nextCycle,
            durationMs: nextMs,
            remainingMs: nextMs,
            targetEpochMs: targetEpochRef.current,
          });
          return;
        }
      }
    }

    if (mode === 'study' && studyPhase === 'focus') {
      const addedMinutes = Math.round(durationMs / 60000);
      const nextMinutes = studyMinutesToday + addedMinutes;
      setStudyMinutesToday(nextMinutes);
      try {
        localStorage.setItem(dailyStatsKey, String(nextMinutes));
      } catch {
        // ignore
      }
    }

    persistCountdown({
      status: 'finished',
      remainingMs: 0,
      targetEpochMs: null,
    });
  }, [
    autoNext,
    completedPomodoros,
    cycleIndex,
    dailyStatsKey,
    durationMs,
    mode,
    persistCountdown,
    pomodoroPhase,
    soundEnabled,
    studyMinutesToday,
    studyPhase,
    toolLabels.alarmFinished,
  ]);

  // Animation frame loop while running
  useEffect(() => {
    if (status !== 'running') {
      if (rafRef.current !== null) {
        cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
      releaseWakeLock();
      return;
    }

    queueMicrotask(() => {
      void requestWakeLock();
    });

    const tick = () => {
      if (isStopwatchMode) {
        if (startPerfRef.current !== null) {
          const current = accumulatedRef.current + (performance.now() - startPerfRef.current);
          setElapsedMs(current);
        }
        rafRef.current = requestAnimationFrame(tick);
      } else if (targetPerfRef.current !== null) {
        const rem = targetPerfRef.current - performance.now();
        if (rem <= 0) {
          handleCountdownComplete();
          return;
        }
        setRemainingMs(rem);
        rafRef.current = requestAnimationFrame(tick);
      }
    };

    rafRef.current = requestAnimationFrame(tick);

    const onVisibility = () => {
      if (document.visibilityState === 'visible') {
        requestWakeLock();
        if (isStopwatchMode && startEpochRef.current !== null) {
          // Resync after backgrounding
          const synced = accumulatedRef.current + Math.max(0, performance.now() - (startPerfRef.current ?? performance.now()));
          setElapsedMs(synced);
        } else if (!isStopwatchMode && targetEpochRef.current !== null) {
          const rem = targetEpochRef.current - Date.now();
          if (rem <= 0) {
            handleCountdownComplete();
          } else {
            targetPerfRef.current = performance.now() + rem;
            setRemainingMs(rem);
          }
        }
      }
    };

    document.addEventListener('visibilitychange', onVisibility);
    return () => {
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
      document.removeEventListener('visibilitychange', onVisibility);
      releaseWakeLock();
    };
  }, [
    handleCountdownComplete,
    isStopwatchMode,
    releaseWakeLock,
    requestWakeLock,
    status,
  ]);

  // Update document.title for timer / countdown / pomodoro / study
  useEffect(() => {
    if (isStopwatchMode) return;
    if (status === 'running' || status === 'paused') {
      const formatted = formatCountdownMain(remainingMs);
      const phasePrefix =
        mode === 'pomodoro'
          ? `${pomodoroPhase === 'focus' ? toolLabels.pomodoroFocus : pomodoroPhase === 'shortBreak' ? toolLabels.pomodoroShortBreak : toolLabels.pomodoroLongBreak} `
          : '';
      document.title = `${formatted} · ${phasePrefix}${siteBrand}`;
    } else if (baseTitleRef.current) {
      document.title = baseTitleRef.current;
    }
  }, [
    isStopwatchMode,
    mode,
    pomodoroPhase,
    remainingMs,
    siteBrand,
    status,
    toolLabels.pomodoroFocus,
    toolLabels.pomodoroLongBreak,
    toolLabels.pomodoroShortBreak,
  ]);

  // Fullscreen listener
  useEffect(() => {
    const onFsChange = () => {
      setIsFullscreen(Boolean(document.fullscreenElement));
    };
    document.addEventListener('fullscreenchange', onFsChange);
    return () => document.removeEventListener('fullscreenchange', onFsChange);
  }, []);

  const handleStartPause = useCallback(() => {
    if (soundEnabled) playSoftClick();

    if (isStopwatchMode) {
      if (status === 'running') {
        const total =
          startPerfRef.current !== null
            ? accumulatedRef.current + (performance.now() - startPerfRef.current)
            : accumulatedRef.current;
        accumulatedRef.current = total;
        startPerfRef.current = null;
        startEpochRef.current = null;
        setElapsedMs(total);
        setStatus('paused');
        setAnnouncement(toolLabels.statusPaused);
        persistStopwatch('paused', total, null, laps);
      } else {
        startPerfRef.current = performance.now();
        startEpochRef.current = Date.now();
        setStatus('running');
        setAnnouncement(toolLabels.statusRunning);
        persistStopwatch('running', accumulatedRef.current, startEpochRef.current, laps);
      }
      return;
    }

    // Countdown modes
    if (status === 'running') {
      const rem =
        targetPerfRef.current !== null
          ? Math.max(0, targetPerfRef.current - performance.now())
          : remainingMs;
      targetPerfRef.current = null;
      targetEpochRef.current = null;
      setRemainingMs(rem);
      setStatus('paused');
      setAnnouncement(toolLabels.statusPaused);
      persistCountdown({ status: 'paused', remainingMs: rem, targetEpochMs: null });
    } else {
      const baseRem = status === 'finished' || remainingMs <= 0 ? durationMs : remainingMs;
      if (baseRem <= 0) return;
      targetPerfRef.current = performance.now() + baseRem;
      targetEpochRef.current = Date.now() + baseRem;
      setRemainingMs(baseRem);
      setStatus('running');
      setAnnouncement(toolLabels.statusRunning);
      persistCountdown({
        status: 'running',
        remainingMs: baseRem,
        targetEpochMs: targetEpochRef.current,
      });
    }
  }, [
    durationMs,
    isStopwatchMode,
    laps,
    persistCountdown,
    persistStopwatch,
    remainingMs,
    soundEnabled,
    status,
    toolLabels.statusPaused,
    toolLabels.statusRunning,
  ]);

  const handleReset = useCallback(() => {
    if (soundEnabled) playSoftClick();
    if (isStopwatchMode) {
      accumulatedRef.current = 0;
      startPerfRef.current = null;
      startEpochRef.current = null;
      setElapsedMs(0);
      setLaps([]);
      setStatus('idle');
      setAnnouncement(toolLabels.statusReady);
      persistStopwatch('idle', 0, null, []);
      return;
    }

    targetPerfRef.current = null;
    targetEpochRef.current = null;
    setRemainingMs(durationMs);
    setStatus('idle');
    setAnnouncement(toolLabels.statusReady);
    persistCountdown({ status: 'idle', remainingMs: durationMs, targetEpochMs: null });
  }, [
    durationMs,
    isStopwatchMode,
    persistCountdown,
    persistStopwatch,
    soundEnabled,
    toolLabels.statusReady,
  ]);

  const handleLap = useCallback(() => {
    if (!isStopwatchMode || status !== 'running') return;
    if (soundEnabled) playSoftClick();
    const total =
      startPerfRef.current !== null
        ? accumulatedRef.current + (performance.now() - startPerfRef.current)
        : elapsedMs;
    const prevTotal = laps.length > 0 ? laps[0].totalMs : 0;
    const split = Math.max(0, total - prevTotal);
    const nextLap: LapEntry = {
      id: laps.length + 1,
      splitMs: split,
      totalMs: total,
    };
    const nextLaps = [nextLap, ...laps];
    setLaps(nextLaps);
    setAnnouncement(`${toolLabels.lap} ${nextLap.id}: ${formatDurationCsv(split)}`);
    persistStopwatch('running', accumulatedRef.current, startEpochRef.current, nextLaps);
  }, [elapsedMs, isStopwatchMode, laps, persistStopwatch, soundEnabled, status, toolLabels.lap]);

  const toggleFullscreen = useCallback(async () => {
    if (typeof document === 'undefined') return;
    try {
      if (!document.fullscreenElement && stageRef.current) {
        await stageRef.current.requestFullscreen();
      } else if (document.fullscreenElement) {
        await document.exitFullscreen();
      }
    } catch {
      // ignore unsupported fullscreen
    }
  }, []);

  const toggleSound = useCallback(() => {
    setSoundEnabled((prev) => {
      const next = !prev;
      try {
        localStorage.setItem('tc_sound', next ? 'on' : 'off');
      } catch {
        // ignore
      }
      if (next) playSoftClick();
      return next;
    });
  }, []);

  // Keyboard shortcuts
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;

      if (e.code === 'Space') {
        e.preventDefault();
        handleStartPause();
      } else if (e.key === 'l' || e.key === 'L') {
        if (isStopwatchMode && status === 'running') {
          e.preventDefault();
          handleLap();
        }
      } else if (e.key === 'r' || e.key === 'R') {
        e.preventDefault();
        handleReset();
      } else if (e.key === 'f' || e.key === 'F') {
        e.preventDefault();
        toggleFullscreen();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [handleLap, handleReset, handleStartPause, isStopwatchMode, status, toggleFullscreen]);

  // Preset selection for timer / countdown
  const applyDurationMs = (nextMs: number) => {
    if (nextMs <= 0) return;
    targetPerfRef.current = null;
    targetEpochRef.current = null;
    setDurationMs(nextMs);
    setRemainingMs(nextMs);
    setStatus('idle');
    const hrs = Math.floor(nextMs / 3600000);
    const mins = Math.floor((nextMs % 3600000) / 60000);
    const secs = Math.floor((nextMs % 60000) / 1000);
    setCustomHours(String(hrs));
    setCustomMinutes(String(mins));
    setCustomSeconds(String(secs));
    persistCountdown({
      status: 'idle',
      durationMs: nextMs,
      remainingMs: nextMs,
      targetEpochMs: null,
    });
  };

  const handleApplyCustom = (e: React.FormEvent) => {
    e.preventDefault();
    const h = Math.max(0, Math.min(99, parseInt(customHours || '0', 10) || 0));
    const m = Math.max(0, Math.min(59, parseInt(customMinutes || '0', 10) || 0));
    const s = Math.max(0, Math.min(59, parseInt(customSeconds || '0', 10) || 0));
    const totalMs = (h * 3600 + m * 60 + s) * 1000;
    if (totalMs > 0) {
      applyDurationMs(totalMs);
    }
  };

  const selectPomodoroPhase = (phase: PomodoroPhase, nextCycle?: number) => {
    const ms = POMODORO_MINUTES[phase] * 60 * 1000;
    targetPerfRef.current = null;
    targetEpochRef.current = null;
    setPomodoroPhase(phase);
    if (nextCycle !== undefined) setCycleIndex(nextCycle);
    setDurationMs(ms);
    setRemainingMs(ms);
    setStatus('idle');
    persistCountdown({
      status: 'idle',
      phase,
      cycleIndex: nextCycle ?? cycleIndex,
      durationMs: ms,
      remainingMs: ms,
      targetEpochMs: null,
    });
  };

  const skipPomodoroPhase = () => {
    if (pomodoroPhase === 'focus') {
      const nextPhase: PomodoroPhase = cycleIndex >= 4 ? 'longBreak' : 'shortBreak';
      selectPomodoroPhase(nextPhase);
    } else {
      const nextCycle = pomodoroPhase === 'longBreak' ? 1 : cycleIndex + 1;
      selectPomodoroPhase('focus', nextCycle);
    }
  };

  const selectStudyPreset = (preset: StudyPresetKey, phase: 'focus' | 'break' = 'focus') => {
    const cfg = STUDY_CONFIGS[preset];
    const mins = phase === 'focus' ? cfg.focusMin : cfg.breakMin;
    const ms = mins * 60 * 1000;
    targetPerfRef.current = null;
    targetEpochRef.current = null;
    setStudyPreset(preset);
    setStudyPhase(phase);
    setDurationMs(ms);
    setRemainingMs(ms);
    setStatus('idle');
    persistCountdown({
      status: 'idle',
      studyPreset: preset,
      studyPhase: phase,
      durationMs: ms,
      remainingMs: ms,
      targetEpochMs: null,
    });
  };

  // Lap analytics
  const lapStats = useMemo(() => {
    if (laps.length < 2) return null;
    let fastest = laps[0];
    let slowest = laps[0];
    let sum = 0;
    for (const lap of laps) {
      sum += lap.splitMs;
      if (lap.splitMs < fastest.splitMs) fastest = lap;
      if (lap.splitMs > slowest.splitMs) slowest = lap;
    }
    return {
      fastestId: fastest.id,
      slowestId: slowest.id,
      avgMs: sum / laps.length,
    };
  }, [laps]);

  const handleCopyLaps = async () => {
    if (laps.length === 0) return;
    const lines = [...laps]
      .reverse()
      .map(
        (l) =>
          `${l.id}\t${formatDurationCsv(l.splitMs)}\t${formatDurationCsv(l.totalMs)}`
      );
    const text = `${toolLabels.lapColIndex}\t${toolLabels.lapColSplit}\t${toolLabels.lapColTotal}\n${lines.join('\n')}`;
    try {
      await navigator.clipboard.writeText(text);
      setCopiedState(true);
      setTimeout(() => setCopiedState(false), 1800);
    } catch {
      // ignore clipboard restriction
    }
  };

  const handleExportCsv = () => {
    if (laps.length === 0) return;
    const rows = [...laps]
      .reverse()
      .map(
        (l) =>
          `${l.id},${formatDurationCsv(l.splitMs)},${formatDurationCsv(l.totalMs)},${Math.round(l.splitMs)},${Math.round(l.totalMs)}`
      );
    const csv = `lap,split,total,split_ms,total_ms\n${rows.join('\n')}`;
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `laps-${getTodayKey()}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const swParts = formatStopwatchParts(elapsedMs);
  const cdMain = formatCountdownMain(remainingMs);
  const progressPct =
    !isStopwatchMode && durationMs > 0
      ? Math.max(0, Math.min(100, ((durationMs - remainingMs) / durationMs) * 100))
      : 0;

  const statusText =
    status === 'running'
      ? toolLabels.statusRunning
      : status === 'paused'
        ? toolLabels.statusPaused
        : status === 'finished'
          ? toolLabels.statusFinished
          : toolLabels.statusReady;

  const primaryActionLabel =
    status === 'running'
      ? toolLabels.pause
      : status === 'paused'
        ? toolLabels.resume
        : toolLabels.start;

  const digitSizeClass =
    mode === 'big' || isFullscreen
      ? 'text-[clamp(2.8rem,11vw,7.25rem)]'
      : 'text-[clamp(2.5rem,9vw,5.25rem)]';

  return (
    <section
      ref={stageRef}
      aria-label={mode}
      className={`rounded-2xl border border-slate-200 bg-white p-4 shadow-xs transition-colors dark:border-slate-800 dark:bg-[#0f1623] sm:p-6 ${
        isFullscreen ? 'flex min-h-screen flex-col justify-center rounded-none border-0 p-6 sm:p-10' : ''
      }`}
    >
      {/* Polite screen reader status announcements */}
      <div className="sr-only" aria-live="polite" aria-atomic="true">
        {announcement}
      </div>

      {/* Top status & mode-specific selector row */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200/80 pb-3 dark:border-slate-800/80">
        <div className="flex items-center gap-3 text-xs font-medium text-slate-600 dark:text-slate-300">
          <span
            className={`inline-flex items-center gap-1.5 font-semibold ${
              status === 'running'
                ? 'text-sky-600 dark:text-sky-400'
                : status === 'finished'
                  ? 'text-amber-600 dark:text-amber-400'
                  : 'text-slate-600 dark:text-slate-300'
            }`}
          >
            {statusText}
          </span>
          {wakeLockOn && (
            <>
              <span aria-hidden="true" className="text-slate-400">·</span>
              <span className="text-slate-500 dark:text-slate-400">{toolLabels.wakeLockActive}</span>
            </>
          )}
          {mode === 'pomodoro' && (
            <>
              <span aria-hidden="true" className="text-slate-400">·</span>
              <span className="tabular-nums">
                {toolLabels.pomodoroSession} {cycleIndex}/4
              </span>
              <span aria-hidden="true" className="text-slate-400">·</span>
              <span className="tabular-nums">
                {toolLabels.pomodoroCompleted}: {completedPomodoros}
              </span>
            </>
          )}
          {mode === 'study' && (
            <>
              <span aria-hidden="true" className="text-slate-400">·</span>
              <span className="tabular-nums">
                {toolLabels.studyMinutesToday}: {studyMinutesToday} {toolLabels.minutesShort}
              </span>
            </>
          )}
        </div>

        {/* Utility actions: Sound, Fullscreen, PWA Install */}
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={toggleSound}
            aria-label={soundEnabled ? toolLabels.soundOn : toolLabels.soundOff}
            title={soundEnabled ? toolLabels.soundOn : toolLabels.soundOff}
            className="inline-flex min-h-[44px] items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-500 dark:border-slate-700/80 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800 whitespace-nowrap shrink-0"
          >
            {soundEnabled ? (
              <Volume2 className="h-4 w-4" aria-hidden="true" />
            ) : (
              <VolumeX className="h-4 w-4" aria-hidden="true" />
            )}
            <span className="hidden sm:inline">
              {soundEnabled ? toolLabels.soundOn : toolLabels.soundOff}
            </span>
          </button>

          <button
            type="button"
            onClick={toggleFullscreen}
            aria-label={isFullscreen ? toolLabels.exitFullscreen : toolLabels.fullscreen}
            title={isFullscreen ? toolLabels.exitFullscreen : toolLabels.fullscreen}
            className="inline-flex min-h-[44px] items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-500 dark:border-slate-700/80 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800 whitespace-nowrap shrink-0"
          >
            {isFullscreen ? (
              <Minimize2 className="h-4 w-4" aria-hidden="true" />
            ) : (
              <Maximize2 className="h-4 w-4" aria-hidden="true" />
            )}
            <span className="hidden sm:inline">
              {isFullscreen ? toolLabels.exitFullscreen : toolLabels.fullscreen}
            </span>
          </button>

          <PWAInstallButton labels={pwaLabels} />
        </div>
      </div>

      {/* Mode-specific phase / label bar */}
      {mode === 'pomodoro' && (
        <div className="mt-4 flex flex-wrap items-center justify-center gap-2">
          {(['focus', 'shortBreak', 'longBreak'] as PomodoroPhase[]).map((phase) => {
            const active = pomodoroPhase === phase;
            const label =
              phase === 'focus'
                ? toolLabels.pomodoroFocus
                : phase === 'shortBreak'
                  ? toolLabels.pomodoroShortBreak
                  : toolLabels.pomodoroLongBreak;
            return (
              <button
                key={phase}
                type="button"
                onClick={() => selectPomodoroPhase(phase)}
                className={`inline-flex min-h-[44px] items-center rounded-lg px-4 py-2 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                  active
                    ? 'bg-sky-600 text-white dark:bg-sky-500 dark:text-slate-950'
                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200 dark:bg-slate-800/80 dark:text-slate-300 dark:hover:bg-slate-800'
                }`}
              >
                {label} · {POMODORO_MINUTES[phase]} {toolLabels.minutesShort}
              </button>
            );
          })}
        </div>
      )}

      {mode === 'study' && (
        <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-wrap items-center gap-2">
            {(
              [
                ['25_5', toolLabels.studyBlock25],
                ['50_10', toolLabels.studyBlock50],
                ['90_20', toolLabels.studyBlock90],
              ] as Array<[StudyPresetKey, string]>
            ).map(([key, label]) => (
              <button
                key={key}
                type="button"
                onClick={() => selectStudyPreset(key, 'focus')}
                className={`inline-flex min-h-[44px] items-center rounded-lg px-3.5 py-2 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                  studyPreset === key
                    ? 'bg-sky-600 text-white dark:bg-sky-500 dark:text-slate-950'
                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200 dark:bg-slate-800/80 dark:text-slate-300 dark:hover:bg-slate-800'
                }`}
              >
                {label}
              </button>
            ))}
            <button
              type="button"
              onClick={() =>
                selectStudyPreset(studyPreset, studyPhase === 'focus' ? 'break' : 'focus')
              }
              className="inline-flex min-h-[44px] items-center rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 whitespace-nowrap shrink-0"
            >
              {studyPhase === 'focus'
                ? `${toolLabels.pomodoroShortBreak} (${STUDY_CONFIGS[studyPreset].breakMin} ${toolLabels.minutesShort})`
                : `${toolLabels.pomodoroFocus} (${STUDY_CONFIGS[studyPreset].focusMin} ${toolLabels.minutesShort})`}
            </button>
          </div>
          <input
            type="text"
            value={eventLabel}
            onChange={(e) => {
              setEventLabel(e.target.value);
              persistCountdown({ eventLabel: e.target.value });
            }}
            placeholder={toolLabels.studySubjectPlaceholder}
            aria-label={toolLabels.studySubjectPlaceholder}
            className="min-h-[44px] w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-sky-500 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 sm:max-w-xs"
          />
        </div>
      )}

      {mode === 'countdown' && (
        <div className="mt-4">
          <input
            type="text"
            value={eventLabel}
            onChange={(e) => {
              setEventLabel(e.target.value);
              persistCountdown({ eventLabel: e.target.value });
            }}
            placeholder={toolLabels.eventLabelPlaceholder}
            aria-label={toolLabels.eventLabelPlaceholder}
            className="mx-auto block min-h-[44px] w-full max-w-md rounded-lg border border-slate-200 bg-slate-50 px-3.5 py-2 text-center text-sm text-slate-900 placeholder:text-slate-400 focus:border-sky-500 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
          />
        </div>
      )}

      {/* Main Digital Display — fixed min-height to prevent any CLS */}
      <div className="my-5 flex min-h-[120px] flex-col items-center justify-center sm:my-7 sm:min-h-[150px]">
        {eventLabel && (mode === 'countdown' || mode === 'study') && (
          <p className="mb-2 text-sm font-semibold text-sky-600 dark:text-sky-400">
            {eventLabel}
          </p>
        )}

        {isStopwatchMode ? (
          <div
            dir="ltr"
            className={`font-mono font-bold tracking-tight text-slate-950 tabular-nums select-none dark:text-white ${digitSizeClass}`}
            aria-label="Elapsed time"
          >
            <span>{swParts.main}</span>
            <span className="text-[0.52em] font-semibold text-sky-600 dark:text-sky-400">
              .{swParts.centis}
            </span>
          </div>
        ) : (
          <div
            dir="ltr"
            className={`font-mono font-bold tracking-tight text-slate-950 tabular-nums select-none dark:text-white ${digitSizeClass}`}
            aria-label="Remaining time"
          >
            {cdMain}
          </div>
        )}

        {/* Reserved 4px progress bar slot on countdown modes (zero layout shift) */}
        {!isStopwatchMode && (
          <div
            role="progressbar"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={Math.round(progressPct)}
            className="mt-4 h-1.5 w-full max-w-lg overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800"
          >
            <div
              className="h-full bg-sky-500 transition-[width] duration-150"
              style={{ width: `${progressPct}%` }}
            />
          </div>
        )}
      </div>

      {/* Alarm finished alert banner */}
      {!isStopwatchMode && status === 'finished' && (
        <div
          role="alert"
          className="mx-auto mb-5 flex max-w-md items-center justify-between gap-3 rounded-xl border border-amber-500/40 bg-amber-500/10 px-4 py-3 text-sm font-semibold text-amber-800 dark:text-amber-200"
        >
          <span>{toolLabels.alarmFinished}</span>
          <button
            type="button"
            onClick={handleReset}
            className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg bg-amber-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-amber-500 whitespace-nowrap shrink-0"
          >
            <BellOff className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{toolLabels.dismissAlarm}</span>
          </button>
        </div>
      )}

      {/* Primary Desktop & Tablet Controls */}
      <div className="flex flex-wrap items-center justify-center gap-3">
        <button
          type="button"
          onClick={handleStartPause}
          className={`inline-flex min-h-[52px] min-w-[148px] items-center justify-center gap-2 rounded-xl px-6 py-3 text-base font-semibold transition-transform active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-500 whitespace-nowrap shrink-0 ${
            status === 'running'
              ? 'bg-amber-500 text-slate-950 hover:bg-amber-400'
              : 'bg-sky-600 text-white hover:bg-sky-500 dark:bg-sky-500 dark:text-slate-950 dark:hover:bg-sky-400'
          }`}
        >
          {status === 'running' ? (
            <Pause className="h-5 w-5" aria-hidden="true" />
          ) : (
            <Play className="h-5 w-5" aria-hidden="true" />
          )}
          <span>{primaryActionLabel}</span>
        </button>

        {isStopwatchMode && (
          <button
            type="button"
            onClick={handleLap}
            disabled={status !== 'running'}
            className="inline-flex min-h-[52px] min-w-[128px] items-center justify-center gap-2 rounded-xl border border-slate-300 bg-slate-100 px-5 py-3 text-base font-semibold text-slate-900 transition-colors hover:bg-slate-200 disabled:cursor-not-allowed disabled:opacity-45 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-500 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:hover:bg-slate-700 whitespace-nowrap shrink-0"
          >
            <Flag className="h-4 w-4" aria-hidden="true" />
            <span>{toolLabels.lap}</span>
          </button>
        )}

        {mode === 'pomodoro' && (
          <button
            type="button"
            onClick={skipPomodoroPhase}
            className="inline-flex min-h-[52px] items-center justify-center gap-2 rounded-xl border border-slate-300 bg-slate-100 px-5 py-3 text-sm font-semibold text-slate-900 transition-colors hover:bg-slate-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-500 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:hover:bg-slate-700 whitespace-nowrap shrink-0"
          >
            <SkipForward className="h-4 w-4" aria-hidden="true" />
            <span>{toolLabels.pomodoroSkip}</span>
          </button>
        )}

        <button
          type="button"
          onClick={handleReset}
          className="inline-flex min-h-[52px] min-w-[120px] items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white px-5 py-3 text-base font-semibold text-slate-800 transition-colors hover:bg-slate-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-500 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800 whitespace-nowrap shrink-0"
        >
          <RotateCcw className="h-4 w-4" aria-hidden="true" />
          <span>{toolLabels.reset}</span>
        </button>
      </div>

      {/* Pomodoro auto-next toggle */}
      {mode === 'pomodoro' && (
        <div className="mt-4 flex justify-center">
          <label className="inline-flex min-h-[44px] cursor-pointer items-center gap-2.5 text-xs font-medium text-slate-600 dark:text-slate-300">
            <input
              type="checkbox"
              checked={autoNext}
              onChange={(e) => {
                setAutoNext(e.target.checked);
                persistCountdown({ autoNext: e.target.checked });
              }}
              className="h-4 w-4 rounded border-slate-300 accent-sky-500"
            />
            <span>{toolLabels.pomodoroAutoNext}</span>
          </label>
        </div>
      )}

      {/* Timer / Countdown Presets & Custom Input */}
      {(mode === 'timer' || mode === 'countdown') && (
        <div className="mt-6 space-y-4 border-t border-slate-200/80 pt-5 dark:border-slate-800/80">
          <div className="flex flex-wrap items-center justify-center gap-2">
            <span className="mr-1 text-xs font-medium text-slate-500 dark:text-slate-400">
              {toolLabels.presetsLabel}:
            </span>
            {TIMER_PRESETS_MIN.map((mins) => {
              const ms = mins * 60 * 1000;
              const isSelected = durationMs === ms;
              return (
                <button
                  key={mins}
                  type="button"
                  onClick={() => applyDurationMs(ms)}
                  className={`inline-flex min-h-[40px] items-center rounded-lg border px-3 py-1.5 text-xs font-semibold tabular-nums transition-colors whitespace-nowrap shrink-0 ${
                    isSelected
                      ? 'border-sky-500 bg-sky-500/15 text-sky-700 dark:text-sky-300'
                      : 'border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800'
                  }`}
                >
                  {mins} {toolLabels.minutesShort}
                </button>
              );
            })}
          </div>

          <form
            onSubmit={handleApplyCustom}
            className="flex flex-wrap items-center justify-center gap-2"
          >
            <span className="mr-1 text-xs font-medium text-slate-500 dark:text-slate-400">
              {toolLabels.customDurationLabel}:
            </span>
            <label className="flex items-center gap-1 text-xs text-slate-600 dark:text-slate-300">
              <input
                type="number"
                dir="ltr"
                min={0}
                max={99}
                value={customHours}
                onChange={(e) => setCustomHours(e.target.value)}
                aria-label={toolLabels.hoursShort}
                className="min-h-[40px] w-14 rounded-lg border border-slate-200 bg-slate-50 px-2 text-center font-mono text-sm tabular-nums text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
              />
              <span>{toolLabels.hoursShort}</span>
            </label>
            <label className="flex items-center gap-1 text-xs text-slate-600 dark:text-slate-300">
              <input
                type="number"
                dir="ltr"
                min={0}
                max={59}
                value={customMinutes}
                onChange={(e) => setCustomMinutes(e.target.value)}
                aria-label={toolLabels.minutesShort}
                className="min-h-[40px] w-14 rounded-lg border border-slate-200 bg-slate-50 px-2 text-center font-mono text-sm tabular-nums text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
              />
              <span>{toolLabels.minutesShort}</span>
            </label>
            <label className="flex items-center gap-1 text-xs text-slate-600 dark:text-slate-300">
              <input
                type="number"
                dir="ltr"
                min={0}
                max={59}
                value={customSeconds}
                onChange={(e) => setCustomSeconds(e.target.value)}
                aria-label={toolLabels.secondsShort}
                className="min-h-[40px] w-14 rounded-lg border border-slate-200 bg-slate-50 px-2 text-center font-mono text-sm tabular-nums text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
              />
              <span>{toolLabels.secondsShort}</span>
            </label>
            <button
              type="submit"
              className="inline-flex min-h-[40px] items-center rounded-lg bg-slate-900 px-3.5 py-2 text-xs font-semibold text-white hover:bg-slate-800 dark:bg-slate-700 dark:hover:bg-slate-600 whitespace-nowrap shrink-0"
            >
              {toolLabels.applyDuration}
            </button>
          </form>
        </div>
      )}

      {/* Stopwatch Laps Table & Export */}
      {isStopwatchMode && (
        <div className="mt-6 border-t border-slate-200/80 pt-4 dark:border-slate-800/80">
          {laps.length === 0 ? (
            <p className="text-center text-xs text-slate-500 dark:text-slate-400">
              {toolLabels.lapsEmpty}
            </p>
          ) : (
            <div className="space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="text-xs font-medium text-slate-600 dark:text-slate-300">
                  {lapStats && (
                    <span className="font-mono tabular-nums">
                      {toolLabels.lapsSummaryAvg}: {formatDurationCsv(lapStats.avgMs)}
                    </span>
                  )}
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={handleCopyLaps}
                    className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800 whitespace-nowrap shrink-0"
                  >
                    {copiedState ? (
                      <Check className="h-3.5 w-3.5 text-emerald-500" aria-hidden="true" />
                    ) : (
                      <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                    )}
                    <span>{copiedState ? toolLabels.copied : toolLabels.copyLaps}</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleExportCsv}
                    className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800 whitespace-nowrap shrink-0"
                  >
                    <Download className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>{toolLabels.exportCsv}</span>
                  </button>
                </div>
              </div>

              <div className="max-h-60 overflow-y-auto rounded-xl border border-slate-200 dark:border-slate-800">
                <table className="w-full text-left text-sm">
                  <thead className="sticky top-0 bg-slate-100 text-xs font-semibold text-slate-600 dark:bg-slate-900 dark:text-slate-300">
                    <tr>
                      <th className="px-3 py-2">{toolLabels.lapColIndex}</th>
                      <th className="px-3 py-2">{toolLabels.lapColSplit}</th>
                      <th className="px-3 py-2 text-right">{toolLabels.lapColTotal}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200 font-mono tabular-nums dark:divide-slate-800">
                    {laps.map((lap) => {
                      const isBest = lapStats?.fastestId === lap.id;
                      const isWorst = lapStats?.slowestId === lap.id;
                      return (
                        <tr
                          key={lap.id}
                          className="bg-white text-slate-800 dark:bg-[#0f1623] dark:text-slate-200"
                        >
                          <td className="px-3 py-2.5 text-xs font-semibold">
                            <span>{pad2(lap.id)}</span>
                            {isBest && (
                              <span className="ml-2 inline-flex items-center gap-1 font-sans text-xs font-semibold text-emerald-600 dark:text-emerald-400">
                                <Award className="h-3.5 w-3.5" aria-hidden="true" />
                                {toolLabels.lapBest}
                              </span>
                            )}
                            {isWorst && (
                              <span className="ml-2 inline-flex items-center gap-1 font-sans text-xs font-semibold text-rose-600 dark:text-rose-400">
                                <TrendingDown className="h-3.5 w-3.5" aria-hidden="true" />
                                {toolLabels.lapWorst}
                              </span>
                            )}
                          </td>
                          <td dir="ltr" className="px-3 py-2.5">{formatDurationCsv(lap.splitMs)}</td>
                          <td dir="ltr" className="px-3 py-2.5 text-right text-slate-500 dark:text-slate-400">
                            {formatDurationCsv(lap.totalMs)}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Subtle keyboard shortcuts legend on desktop */}
      <div className="mt-4 hidden flex-wrap items-center justify-center gap-x-4 gap-y-1 text-xs text-slate-500 dark:text-slate-400 md:flex">
        <span>{toolLabels.shortcutSpace}</span>
        {isStopwatchMode && (
          <>
            <span aria-hidden="true">·</span>
            <span>{toolLabels.shortcutLap}</span>
          </>
        )}
        <span aria-hidden="true">·</span>
        <span>{toolLabels.shortcutReset}</span>
        <span aria-hidden="true">·</span>
        <span>{toolLabels.shortcutFullscreen}</span>
      </div>

      {/* Mobile sticky thumb-zone bottom control bar (compact <12% mobile height) */}
      <div className="md:hidden fixed bottom-0 inset-x-0 z-30 border-t border-slate-200/90 bg-white/95 px-3 pt-2 pb-safe backdrop-blur-md dark:border-slate-800/90 dark:bg-[#090d16]/95">
        <div className="mx-auto flex max-w-md items-center gap-2">
          <button
            type="button"
            onClick={handleStartPause}
            className={`inline-flex min-h-[48px] flex-1 items-center justify-center gap-1.5 rounded-xl px-3 text-sm font-semibold transition-transform active:scale-[0.98] ${
              status === 'running'
                ? 'bg-amber-500 text-slate-950'
                : 'bg-sky-600 text-white dark:bg-sky-500 dark:text-slate-950'
            }`}
          >
            {status === 'running' ? (
              <Pause className="h-4 w-4" aria-hidden="true" />
            ) : (
              <Play className="h-4 w-4" aria-hidden="true" />
            )}
            <span>{primaryActionLabel}</span>
          </button>

          {isStopwatchMode && (
            <button
              type="button"
              onClick={handleLap}
              disabled={status !== 'running'}
              className="inline-flex min-h-[48px] min-w-[84px] items-center justify-center gap-1 rounded-xl border border-slate-300 bg-slate-100 px-3 text-sm font-semibold text-slate-900 disabled:opacity-40 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
            >
              <Flag className="h-4 w-4" aria-hidden="true" />
              <span>{toolLabels.lap}</span>
            </button>
          )}

          <button
            type="button"
            onClick={handleReset}
            aria-label={toolLabels.reset}
            className="inline-flex min-h-[48px] min-w-[48px] items-center justify-center rounded-xl border border-slate-300 bg-white px-3 text-slate-800 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
          >
            <RotateCcw className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      </div>
    </section>
  );
}
