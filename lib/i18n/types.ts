import type { PageId, ToolPageId } from './routes';

export interface FaqItem {
  question: string;
  answer: string;
}

export interface HowToStep {
  name: string;
  text: string;
}

export interface QaBlock {
  question: string;
  directAnswer: string;
  detail?: string;
}

export interface UseCaseItem {
  category: string;
  tip: string;
}

export interface ToolPageContent {
  navLabel: string;
  breadcrumbLabel: string;
  seoTitle: string;
  seoDescription: string;
  h1: string;
  ogSubtitle: string;
  appName: string;
  featureList: string[];
  directAnswerTitle: string;
  directAnswer: string;
  howTo: {
    title: string;
    description: string;
    steps: HowToStep[];
  };
  qaBlocks: QaBlock[];
  comparison: {
    title: string;
    headers: [string, string, string, string];
    rows: Array<[string, string, string, string]>;
  };
  useCases: {
    title: string;
    items: UseCaseItem[];
  };
  faqTitle: string;
  faqs: FaqItem[];
}

export interface InfoPageSection {
  heading: string;
  paragraphs: string[];
}

export interface InfoPageContent {
  navLabel: string;
  breadcrumbLabel: string;
  seoTitle: string;
  seoDescription: string;
  h1: string;
  lead: string;
  sections: InfoPageSection[];
}

export interface Dictionary {
  site: {
    brand: string;
    tagline: string;
    homeBreadcrumb: string;
    skipToTool: string;
    languageLabel: string;
    themeToLight: string;
    themeToDark: string;
    updatedLabel: string;
    authorLine: string;
    aboutLinkText: string;
    relatedToolsTitle: string;
    relatedToolsSubtitle: string;
    footerCopyright: string;
    footerNote: string;
    offlineBadge: string;
    installApp: string;
    installIosTitle: string;
    installIosStep1: string;
    installIosStep2: string;
    close: string;
    notFoundTitle: string;
    notFoundDescription: string;
    notFoundBackHome: string;
    menuLabel: string;
    allToolsLabel: string;
  };
  tool: {
    statusReady: string;
    statusRunning: string;
    statusPaused: string;
    statusFinished: string;
    start: string;
    pause: string;
    resume: string;
    reset: string;
    lap: string;
    fullscreen: string;
    exitFullscreen: string;
    soundOn: string;
    soundOff: string;
    copyLaps: string;
    copied: string;
    exportCsv: string;
    clearLaps: string;
    lapColIndex: string;
    lapColSplit: string;
    lapColTotal: string;
    lapBest: string;
    lapWorst: string;
    lapsSummaryAvg: string;
    lapsEmpty: string;
    shortcutsLabel: string;
    shortcutSpace: string;
    shortcutLap: string;
    shortcutReset: string;
    shortcutFullscreen: string;
    presetsLabel: string;
    customDurationLabel: string;
    applyDuration: string;
    hoursShort: string;
    minutesShort: string;
    secondsShort: string;
    eventLabelPlaceholder: string;
    alarmFinished: string;
    dismissAlarm: string;
    pomodoroFocus: string;
    pomodoroShortBreak: string;
    pomodoroLongBreak: string;
    pomodoroSession: string;
    pomodoroCompleted: string;
    pomodoroAutoNext: string;
    pomodoroSkip: string;
    studyBlock25: string;
    studyBlock50: string;
    studyBlock90: string;
    studySubjectPlaceholder: string;
    studyMinutesToday: string;
    wakeLockActive: string;
  };
  contactForm: {
    nameLabel: string;
    namePlaceholder: string;
    emailLabel: string;
    emailPlaceholder: string;
    topicLabel: string;
    topics: string[];
    messageLabel: string;
    messagePlaceholder: string;
    submitLabel: string;
    copyEmailLabel: string;
    emailCopied: string;
    directEmail: string;
    successTitle: string;
    successBody: string;
    errorMissing: string;
  };
  navLinks: Array<{ pageId: PageId; label: string }>;
  footerToolLinks: ToolPageId[];
  footerInfoLinks: Array<'about' | 'contact' | 'privacy' | 'terms'>;
  tools: Record<ToolPageId, ToolPageContent>;
  info: Record<'about' | 'contact' | 'privacy' | 'terms', InfoPageContent>;
}
