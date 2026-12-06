import { isValidLocale, LOCALES } from '@/lib/i18n/config';
import { ALL_PAGE_IDS, PAGE_SLUGS, resolvePageIdFromSlug } from '@/lib/i18n/routes';
import { OG_SIZE, renderOgCardForPage } from '@/lib/seo/og-card';

export const size = OG_SIZE;
export const contentType = 'image/png';
export const dynamic = 'force-static';

export function generateStaticParams() {
  const params: Array<{ locale: string; slug: string }> = [];
  for (const locale of LOCALES) {
    for (const pageId of ALL_PAGE_IDS) {
      const slug = PAGE_SLUGS[pageId][locale];
      if (slug) {
        params.push({ locale, slug });
      }
    }
  }
  return params;
}

export default async function InnerOgImage({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}) {
  const { locale, slug } = await params;
  const safeLocale = isValidLocale(locale) ? locale : 'es';
  const pageId = resolvePageIdFromSlug(safeLocale, slug) ?? 'home';

  return renderOgCardForPage({
    pageId,
    locale: safeLocale,
  });
}
