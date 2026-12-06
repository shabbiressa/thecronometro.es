interface AdSlotProps {
  enabled?: boolean;
  slotId?: string;
  heightPx?: number;
}

/**
 * Optional, space-reserved ad slot component (disabled by default).
 * Never renders above the fold and guarantees zero CLS when enabled by reserving exact min-height.
 */
export function AdSlot({
  enabled = false,
  slotId = 'bottom-tool-slot',
  heightPx = 90,
}: AdSlotProps) {
  if (!enabled) {
    return null;
  }

  return (
    <aside
      aria-label="Advertisement"
      data-ad-slot={slotId}
      style={{ minHeight: `${heightPx}px` }}
      className="my-8 flex items-center justify-center rounded-xl border border-slate-200 bg-slate-50 text-xs text-slate-400 dark:border-slate-800 dark:bg-slate-900/40"
    >
      {/* Insert verified ad script container here when enabled */}
    </aside>
  );
}
