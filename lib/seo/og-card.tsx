import { ImageResponse } from 'next/og';
import { LOCALE_META, SITE_NAME, type Locale } from '@/lib/i18n/config';
import { isToolPage, type PageId } from '@/lib/i18n/routes';
import { getDictionary } from '@/lib/i18n/dictionaries';

export const OG_SIZE = {
  width: 1200,
  height: 630,
};

// Satori's bundled font supports Latin characters cleanly; non-Latin scripts
// (Devanagari, Bengali, Cyrillic, Japanese, Korean, Arabic) and extended diacritics
// fall back cleanly to the English card copy while keeping their native locale badge.
const NON_LATIN_OR_EXTENDED_LOCALES = new Set<Locale>([
  'hi',
  'ru',
  'bn',
  'ja',
  'ko',
  'ar',
  'bg',
  'pl',
  'tr',
]);

export function renderOgCardForPage({
  pageId,
  locale,
}: {
  pageId: PageId;
  locale: Locale;
}) {
  const safeDictLocale: Locale = NON_LATIN_OR_EXTENDED_LOCALES.has(locale) ? 'en' : locale;
  const dict = getDictionary(safeDictLocale);
  const title = isToolPage(pageId) ? dict.tools[pageId].h1 : dict.info[pageId].h1;
  const subtitle = isToolPage(pageId) ? dict.tools[pageId].ogSubtitle : dict.site.tagline;
  const localeBadge = `${LOCALE_META[locale].shortLabel} · ${LOCALE_META[locale].hreflang}`;

  return renderOgCard({
    title,
    subtitle,
    localeBadge,
  });
}

export function renderOgCard({
  title,
  subtitle,
  localeBadge,
}: {
  title: string;
  subtitle: string;
  localeBadge: string;
}) {
  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          backgroundColor: '#090D16',
          color: '#F8FAFC',
          padding: '64px',
          fontFamily: 'sans-serif',
        }}
      >
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
            <div
              style={{
                width: '44px',
                height: '44px',
                borderRadius: '22px',
                border: '4px solid #38BDF8',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: '20px',
                fontWeight: 700,
                color: '#38BDF8',
              }}
            >
              00
            </div>
            <span style={{ fontSize: '28px', fontWeight: 700, letterSpacing: '-0.02em' }}>
              {SITE_NAME}
            </span>
          </div>
          <span
            style={{
              fontSize: '20px',
              fontWeight: 600,
              color: '#38BDF8',
              border: '2px solid #1E293B',
              borderRadius: '10px',
              padding: '8px 18px',
            }}
          >
            {localeBadge}
          </span>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
          <div
            style={{
              fontSize: '60px',
              fontWeight: 800,
              lineHeight: 1.12,
              letterSpacing: '-0.03em',
              maxWidth: '1000px',
            }}
          >
            {title}
          </div>
          <div
            style={{
              fontSize: '28px',
              fontWeight: 500,
              color: '#94A3B8',
            }}
          >
            {subtitle}
          </div>
        </div>

        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            borderTop: '1px solid #1E293B',
            paddingTop: '24px',
            fontSize: '24px',
            fontWeight: 700,
            color: '#38BDF8',
            fontFamily: 'monospace',
          }}
        >
          <span>00:00:00.00</span>
          <span style={{ fontSize: '20px', color: '#64748B', fontFamily: 'sans-serif' }}>
            PWA · Offline · Tabular Precision
          </span>
        </div>
      </div>
    ),
    {
      ...OG_SIZE,
    }
  );
}
