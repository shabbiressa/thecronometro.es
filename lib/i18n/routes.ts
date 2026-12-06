import { LOCALES, LOCALE_META, SITE_URL, type Locale } from './config';

export const TOOL_PAGE_IDS = [
  'home',
  'timer',
  'pomodoro',
  'study',
  'big',
  'digital',
  'countdown',
] as const;

export const INFO_PAGE_IDS = ['about', 'contact', 'privacy', 'terms'] as const;

export const ALL_PAGE_IDS = [...TOOL_PAGE_IDS, ...INFO_PAGE_IDS] as const;
export type PageId = (typeof ALL_PAGE_IDS)[number];
export type ToolPageId = (typeof TOOL_PAGE_IDS)[number];

export type ToolMode = 'stopwatch' | 'big' | 'digital' | 'timer' | 'countdown' | 'pomodoro' | 'study';

export const PAGE_SLUGS: Record<PageId, Record<Locale, string>> = {
  home: {
    es: '',
    en: '',
    hi: '',
    ru: '',
    fr: '',
    de: '',
    it: '',
    pt: '',
    bn: '',
    ja: '',
    ko: '',
    ms: '',
    pl: '',
    id: '',
    ar: '',
    bg: '',
    tr: '',
    sv: '',
  },
  timer: {
    es: 'temporizador',
    en: 'timer',
    hi: 'timer',
    ru: 'tajmer',
    fr: 'minuteur',
    de: 'timer',
    it: 'timer',
    pt: 'temporizador',
    bn: 'timer',
    ja: 'timer',
    ko: 'timer',
    ms: 'pemasa',
    pl: 'minutnik',
    id: 'penghitung-waktu',
    ar: 'timer',
    bg: 'tajmer',
    tr: 'zamanlayici',
    sv: 'timer',
  },
  pomodoro: {
    es: 'cronometro-pomodoro',
    en: 'pomodoro-timer',
    hi: 'pomodoro-timer',
    ru: 'pomodoro-tajmer',
    fr: 'minuteur-pomodoro',
    de: 'pomodoro-timer',
    it: 'timer-pomodoro',
    pt: 'cronometro-pomodoro',
    bn: 'pomodoro-timer',
    ja: 'pomodoro-timer',
    ko: 'pomodoro-timer',
    ms: 'pemasa-pomodoro',
    pl: 'minutnik-pomodoro',
    id: 'timer-pomodoro',
    ar: 'pomodoro-timer',
    bg: 'pomodoro-tajmer',
    tr: 'pomodoro-sayaci',
    sv: 'pomodoro-timer',
  },
  study: {
    es: 'cronometro-estudio',
    en: 'study-timer',
    hi: 'study-timer',
    ru: 'tajmer-dlya-ucheby',
    fr: 'minuteur-etude',
    de: 'lerntimer',
    it: 'timer-studio',
    pt: 'cronometro-estudo',
    bn: 'study-timer',
    ja: 'study-timer',
    ko: 'study-timer',
    ms: 'pemasa-belajar',
    pl: 'minutnik-do-nauki',
    id: 'timer-belajar',
    ar: 'study-timer',
    bg: 'tajmer-za-uchene',
    tr: 'ders-calisma-sayaci',
    sv: 'studietimer',
  },
  big: {
    es: 'cronometro-grande',
    en: 'big-stopwatch',
    hi: 'big-stopwatch',
    ru: 'bolshoj-sekundomer',
    fr: 'grand-chronometre',
    de: 'grosse-stoppuhr',
    it: 'cronometro-grande',
    pt: 'cronometro-grande',
    bn: 'big-stopwatch',
    ja: 'big-stopwatch',
    ko: 'big-stopwatch',
    ms: 'jam-randik-besar',
    pl: 'duzy-stoper',
    id: 'stopwatch-besar',
    ar: 'big-stopwatch',
    bg: 'golyam-hronometar',
    tr: 'buyuk-kronometre',
    sv: 'stor-stoppur',
  },
  digital: {
    es: 'cronometro-digital',
    en: 'digital-stopwatch',
    hi: 'digital-stopwatch',
    ru: 'tsifrovoj-sekundomer',
    fr: 'chronometre-numerique',
    de: 'digitale-stoppuhr',
    it: 'cronometro-digitale',
    pt: 'cronometro-digital',
    bn: 'digital-stopwatch',
    ja: 'digital-stopwatch',
    ko: 'digital-stopwatch',
    ms: 'jam-randik-digital',
    pl: 'cyfrowy-stoper',
    id: 'stopwatch-digital',
    ar: 'digital-stopwatch',
    bg: 'tsifrov-hronometar',
    tr: 'dijital-kronometre',
    sv: 'digitalt-stoppur',
  },
  countdown: {
    es: 'cuenta-regresiva',
    en: 'countdown-timer',
    hi: 'countdown-timer',
    ru: 'obratnyj-otschet',
    fr: 'compte-a-rebours',
    de: 'countdown',
    it: 'conto-alla-rovescia',
    pt: 'contagem-regressiva',
    bn: 'countdown-timer',
    ja: 'countdown-timer',
    ko: 'countdown-timer',
    ms: 'kira-detik',
    pl: 'odliczanie',
    id: 'hitung-mundur',
    ar: 'countdown-timer',
    bg: 'obratno-broene',
    tr: 'geri-sayim',
    sv: 'nedrakning',
  },
  about: {
    es: 'acerca-de',
    en: 'about',
    hi: 'about',
    ru: 'o-nas',
    fr: 'a-propos',
    de: 'ueber-uns',
    it: 'chi-siamo',
    pt: 'sobre',
    bn: 'about',
    ja: 'about',
    ko: 'about',
    ms: 'tentang',
    pl: 'o-nas',
    id: 'tentang',
    ar: 'about',
    bg: 'za-nas',
    tr: 'hakkimizda',
    sv: 'om-oss',
  },
  contact: {
    es: 'contacto',
    en: 'contact',
    hi: 'contact',
    ru: 'kontakty',
    fr: 'contact',
    de: 'kontakt',
    it: 'contatti',
    pt: 'contato',
    bn: 'contact',
    ja: 'contact',
    ko: 'contact',
    ms: 'hubungi',
    pl: 'kontakt',
    id: 'kontak',
    ar: 'contact',
    bg: 'kontakti',
    tr: 'iletisim',
    sv: 'kontakt',
  },
  privacy: {
    es: 'privacidad',
    en: 'privacy',
    hi: 'privacy',
    ru: 'konfidentsialnost',
    fr: 'confidentialite',
    de: 'datenschutz',
    it: 'privacy',
    pt: 'privacidade',
    bn: 'privacy',
    ja: 'privacy',
    ko: 'privacy',
    ms: 'privasi',
    pl: 'prywatnosc',
    id: 'privasi',
    ar: 'privacy',
    bg: 'poveritelnost',
    tr: 'gizlilik',
    sv: 'integritet',
  },
  terms: {
    es: 'terminos',
    en: 'terms',
    hi: 'terms',
    ru: 'usloviya',
    fr: 'conditions',
    de: 'nutzungsbedingungen',
    it: 'termini',
    pt: 'termos',
    bn: 'terms',
    ja: 'terms',
    ko: 'terms',
    ms: 'terma',
    pl: 'regulamin',
    id: 'ketentuan',
    ar: 'terms',
    bg: 'usloviya',
    tr: 'kullanim-kosullari',
    sv: 'villkor',
  },
};

export function isToolPage(pageId: PageId): pageId is ToolPageId {
  return (TOOL_PAGE_IDS as readonly string[]).includes(pageId);
}

export function getToolMode(pageId: ToolPageId): ToolMode {
  switch (pageId) {
    case 'home':
      return 'stopwatch';
    case 'big':
      return 'big';
    case 'digital':
      return 'digital';
    case 'timer':
      return 'timer';
    case 'countdown':
      return 'countdown';
    case 'pomodoro':
      return 'pomodoro';
    case 'study':
      return 'study';
  }
}

export function getLocalizedPath(pageId: PageId, locale: Locale): string {
  const prefix = LOCALE_META[locale].prefix;
  const slug = PAGE_SLUGS[pageId][locale];
  if (!slug) {
    return prefix || '/';
  }
  return `${prefix}/${slug}`;
}

export function getAbsoluteUrl(pageId: PageId, locale: Locale): string {
  const path = getLocalizedPath(pageId, locale);
  return `${SITE_URL}${path}`;
}

export function resolvePageIdFromSlug(locale: Locale, slug: string): PageId | null {
  for (const pageId of ALL_PAGE_IDS) {
    if (PAGE_SLUGS[pageId][locale] === slug) {
      return pageId;
    }
  }
  return null;
}

export function getAlternateUrls(pageId: PageId): Record<string, string> {
  const alternates: Record<string, string> = {};
  for (const loc of LOCALES) {
    alternates[LOCALE_META[loc].hreflang] = getAbsoluteUrl(pageId, loc);
  }
  alternates['x-default'] = getAbsoluteUrl(pageId, 'es');
  return alternates;
}

export function getOgImagePath(pageId: PageId, locale: Locale): string {
  const path = getLocalizedPath(pageId, locale);
  if (path === '/') {
    return '/opengraph-image';
  }
  return `${path}/opengraph-image`;
}
