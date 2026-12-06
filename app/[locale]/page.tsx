import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { isValidLocale, LOCALES } from '@/lib/i18n/config';
import { getDictionary } from '@/lib/i18n/dictionaries';
import { buildPageMetadata } from '@/lib/seo/metadata';
import {
  buildFAQPageSchema,
  buildHowToSchema,
  buildOrganizationSchema,
  buildWebApplicationSchema,
  buildWebSiteSchema,
} from '@/lib/schema/builders';
import { JsonLd } from '@/components/seo/JsonLd';
import { SiteHeader } from '@/components/layout/SiteHeader';
import { SiteFooter } from '@/components/layout/SiteFooter';
import { ChronographSuite } from '@/components/tool/ChronographSuite';
import { ToolAeoContent } from '@/components/content/ToolAeoContent';

export const dynamic = 'force-static';
export const dynamicParams = false;

export function generateStaticParams() {
  return LOCALES.map((locale) => ({ locale }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  if (!isValidLocale(locale)) return {};
  return buildPageMetadata('home', locale);
}

export default async function HomePage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!isValidLocale(locale)) {
    notFound();
  }

  const dict = getDictionary(locale);
  const content = dict.tools.home;

  const schemas = [
    buildOrganizationSchema(),
    buildWebSiteSchema(locale),
    buildWebApplicationSchema('home', locale, dict),
    buildHowToSchema(content.howTo, 'home', locale),
    buildFAQPageSchema(content.faqs, locale),
  ];

  return (
    <>
      <JsonLd data={schemas} />
      <SiteHeader locale={locale} pageId="home" dict={dict} />

      <main id="main-tool" className="mx-auto max-w-5xl px-4 pt-5 pb-8 sm:px-6 sm:pt-7">
        <h1 className="mb-4 text-balance text-2xl font-bold tracking-tight text-slate-950 dark:text-white sm:text-3xl">
          {content.h1}
        </h1>

        <ChronographSuite
          mode="stopwatch"
          toolLabels={dict.tool}
          pwaLabels={{
            installApp: dict.site.installApp,
            installIosTitle: dict.site.installIosTitle,
            installIosStep1: dict.site.installIosStep1,
            installIosStep2: dict.site.installIosStep2,
            close: dict.site.close,
            offlineBadge: dict.site.offlineBadge,
          }}
          siteBrand={dict.site.brand}
        />

        <ToolAeoContent locale={locale} pageId="home" dict={dict} />
      </main>

      <SiteFooter locale={locale} pageId="home" dict={dict} />
    </>
  );
}
