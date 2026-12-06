import type { Metadata } from 'next';
import { LOCALES, LOCALE_META, SITE_NAME, SITE_URL, type Locale } from '@/lib/i18n/config';
import { getDictionary } from '@/lib/i18n/dictionaries';
import {
  getAbsoluteUrl,
  getAlternateUrls,
  getOgImagePath,
  isToolPage,
  type PageId,
} from '@/lib/i18n/routes';

export function buildPageMetadata(pageId: PageId, locale: Locale): Metadata {
  const dict = getDictionary(locale);
  const content = isToolPage(pageId) ? dict.tools[pageId] : dict.info[pageId];
  const canonical = getAbsoluteUrl(pageId, locale);
  const alternates = getAlternateUrls(pageId);
  const ogImageUrl = `${SITE_URL}${getOgImagePath(pageId, locale)}`;
  const localeMeta = LOCALE_META[locale];
  const alternateOgLocales = LOCALES.filter((l) => l !== locale).map(
    (l) => LOCALE_META[l].ogLocale
  );

  return {
    title: content.seoTitle,
    description: content.seoDescription,
    alternates: {
      canonical,
      languages: alternates,
    },
    openGraph: {
      type: 'website',
      locale: localeMeta.ogLocale,
      alternateLocale: alternateOgLocales,
      url: canonical,
      siteName: SITE_NAME,
      title: content.seoTitle,
      description: content.seoDescription,
      images: [
        {
          url: ogImageUrl,
          width: 1200,
          height: 630,
          alt: content.seoTitle,
        },
      ],
    },
    twitter: {
      card: 'summary_large_image',
      title: content.seoTitle,
      description: content.seoDescription,
      images: [ogImageUrl],
    },
    robots: {
      index: true,
      follow: true,
      googleBot: {
        index: true,
        follow: true,
        'max-image-preview': 'large',
        'max-snippet': -1,
        'max-video-preview': -1,
      },
    },
  };
}
