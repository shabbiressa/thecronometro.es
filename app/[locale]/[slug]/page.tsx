import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { isValidLocale, LOCALES } from '@/lib/i18n/config';
import { getDictionary } from '@/lib/i18n/dictionaries';
import {
  ALL_PAGE_IDS,
  getToolMode,
  isToolPage,
  PAGE_SLUGS,
  resolvePageIdFromSlug,
} from '@/lib/i18n/routes';
import { buildPageMetadata } from '@/lib/seo/metadata';
import {
  buildBreadcrumbListSchema,
  buildFAQPageSchema,
  buildHowToSchema,
  buildWebApplicationSchema,
} from '@/lib/schema/builders';
import { JsonLd } from '@/components/seo/JsonLd';
import { Breadcrumbs } from '@/components/seo/Breadcrumbs';
import { SiteHeader } from '@/components/layout/SiteHeader';
import { SiteFooter } from '@/components/layout/SiteFooter';
import { ChronographSuite } from '@/components/tool/ChronographSuite';
import { ToolAeoContent } from '@/components/content/ToolAeoContent';
import { StaticInfoPage } from '@/components/content/StaticInfoPage';

export const dynamic = 'force-static';
export const dynamicParams = false;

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

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}): Promise<Metadata> {
  const { locale, slug } = await params;
  if (!isValidLocale(locale)) return {};
  const pageId = resolvePageIdFromSlug(locale, slug);
  if (!pageId || pageId === 'home') return {};
  return buildPageMetadata(pageId, locale);
}

export default async function LocalizedInnerPage({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}) {
  const { locale, slug } = await params;
  if (!isValidLocale(locale)) {
    notFound();
  }

  const pageId = resolvePageIdFromSlug(locale, slug);
  if (!pageId || pageId === 'home') {
    notFound();
  }

  const dict = getDictionary(locale);

  if (!isToolPage(pageId)) {
    const infoContent = dict.info[pageId];
    const breadcrumbSchema = buildBreadcrumbListSchema(
      [
        { name: dict.site.homeBreadcrumb, pageId: 'home' },
        { name: infoContent.breadcrumbLabel, pageId },
      ],
      locale
    );

    return (
      <>
        <JsonLd data={breadcrumbSchema} />
        <SiteHeader locale={locale} pageId={pageId} dict={dict} />
        <main id="main-tool">
          <StaticInfoPage locale={locale} pageId={pageId} dict={dict} />
        </main>
        <SiteFooter locale={locale} pageId={pageId} dict={dict} />
      </>
    );
  }

  const content = dict.tools[pageId];
  const toolMode = getToolMode(pageId);

  const schemas = [
    buildBreadcrumbListSchema(
      [
        { name: dict.site.homeBreadcrumb, pageId: 'home' },
        { name: content.breadcrumbLabel, pageId },
      ],
      locale
    ),
    buildWebApplicationSchema(pageId, locale, dict),
    buildHowToSchema(content.howTo, pageId, locale),
    buildFAQPageSchema(content.faqs, locale),
  ];

  return (
    <>
      <JsonLd data={schemas} />
      <SiteHeader locale={locale} pageId={pageId} dict={dict} />

      <main id="main-tool" className="mx-auto max-w-5xl px-4 pt-4 pb-8 sm:px-6 sm:pt-6">
        <Breadcrumbs
          locale={locale}
          items={[
            { label: dict.site.homeBreadcrumb, pageId: 'home' },
            { label: content.breadcrumbLabel, pageId },
          ]}
        />

        <h1 className="mb-4 text-balance text-2xl font-bold tracking-tight text-slate-950 dark:text-white sm:text-3xl">
          {content.h1}
        </h1>

        <ChronographSuite
          mode={toolMode}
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

        <ToolAeoContent locale={locale} pageId={pageId} dict={dict} />
      </main>

      <SiteFooter locale={locale} pageId={pageId} dict={dict} />
    </>
  );
}
