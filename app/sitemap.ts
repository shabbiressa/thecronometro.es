import type { MetadataRoute } from 'next';
import { LAST_UPDATED_ISO, LOCALES, LOCALE_META } from '@/lib/i18n/config';
import { ALL_PAGE_IDS, getAbsoluteUrl, isToolPage, type PageId } from '@/lib/i18n/routes';

function getPriority(pageId: PageId): number {
  if (pageId === 'home') return 1.0;
  if (isToolPage(pageId)) return 0.9;
  if (pageId === 'about' || pageId === 'contact') return 0.5;
  return 0.3;
}

function getChangeFrequency(
  pageId: PageId
): 'weekly' | 'monthly' | 'yearly' {
  if (pageId === 'home' || isToolPage(pageId)) return 'weekly';
  if (pageId === 'about' || pageId === 'contact') return 'monthly';
  return 'yearly';
}

export default function sitemap(): MetadataRoute.Sitemap {
  const entries: MetadataRoute.Sitemap = [];

  for (const pageId of ALL_PAGE_IDS) {
    const languages: Record<string, string> = {};
    for (const loc of LOCALES) {
      languages[LOCALE_META[loc].hreflang] = getAbsoluteUrl(pageId, loc);
    }
    languages['x-default'] = getAbsoluteUrl(pageId, 'es');

    for (const locale of LOCALES) {
      entries.push({
        url: getAbsoluteUrl(pageId, locale),
        lastModified: new Date(LAST_UPDATED_ISO),
        changeFrequency: getChangeFrequency(pageId),
        priority: getPriority(pageId),
        alternates: {
          languages,
        },
      });
    }
  }

  return entries;
}
