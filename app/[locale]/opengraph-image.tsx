import { isValidLocale, LOCALES } from '@/lib/i18n/config';
import { OG_SIZE, renderOgCardForPage } from '@/lib/seo/og-card';

export const size = OG_SIZE;
export const contentType = 'image/png';
export const dynamic = 'force-static';

export function generateStaticParams() {
  return LOCALES.map((locale) => ({ locale }));
}

export default async function HomeOgImage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const safeLocale = isValidLocale(locale) ? locale : 'es';

  return renderOgCardForPage({
    pageId: 'home',
    locale: safeLocale,
  });
}
