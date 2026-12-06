import type { JsonLdThing } from '@/components/seo/JsonLd';
import {
  CONTACT_EMAIL,
  LOCALES,
  LOCALE_META,
  SITE_NAME,
  SITE_URL,
  type Locale,
} from '@/lib/i18n/config';
import { getAbsoluteUrl, type PageId, type ToolPageId } from '@/lib/i18n/routes';
import type { Dictionary, FaqItem, ToolPageContent } from '@/lib/i18n/types';

export function buildOrganizationSchema(): JsonLdThing {
  return {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    '@id': `${SITE_URL}/#organization`,
    name: SITE_NAME,
    url: SITE_URL,
    logo: {
      '@type': 'ImageObject',
      url: `${SITE_URL}/pwa-512x512.png`,
      width: 512,
      height: 512,
    },
    contactPoint: {
      '@type': 'ContactPoint',
      email: CONTACT_EMAIL,
      contactType: 'customer support',
      availableLanguage: LOCALES.map((loc) => LOCALE_META[loc].hreflang),
    },
    // Add verified social profiles below when live:
    sameAs: [],
  };
}

export function buildWebSiteSchema(locale: Locale): JsonLdThing {
  return {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    '@id': `${SITE_URL}/#website-${locale}`,
    name: SITE_NAME,
    url: getAbsoluteUrl('home', locale),
    inLanguage: LOCALE_META[locale].htmlLang,
    publisher: {
      '@id': `${SITE_URL}/#organization`,
    },
  };
}

export function buildWebApplicationSchema(
  pageId: ToolPageId,
  locale: Locale,
  dict: Dictionary
): JsonLdThing {
  const content = dict.tools[pageId];
  const meta = LOCALE_META[locale];
  return {
    '@context': 'https://schema.org',
    '@type': 'WebApplication',
    name: content.appName,
    description: content.seoDescription,
    url: getAbsoluteUrl(pageId, locale),
    applicationCategory: 'UtilitiesApplication',
    operatingSystem: 'Any (web browser)',
    browserRequirements: 'Requires HTML5 and JavaScript',
    inLanguage: meta.htmlLang,
    isAccessibleForFree: true,
    offers: {
      '@type': 'Offer',
      price: '0',
      priceCurrency: meta.currency,
    },
    featureList: content.featureList,
    publisher: {
      '@id': `${SITE_URL}/#organization`,
    },
  };
}

export function buildFAQPageSchema(faqs: FaqItem[], locale: Locale): JsonLdThing {
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    inLanguage: LOCALE_META[locale].htmlLang,
    mainEntity: faqs.map((faq) => ({
      '@type': 'Question',
      name: faq.question,
      acceptedAnswer: {
        '@type': 'Answer',
        text: faq.answer,
      },
    })),
  };
}

export function buildBreadcrumbListSchema(
  items: Array<{ name: string; pageId: PageId }>,
  locale: Locale
): JsonLdThing {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    inLanguage: LOCALE_META[locale].htmlLang,
    itemListElement: items.map((item, idx) => ({
      '@type': 'ListItem',
      position: idx + 1,
      name: item.name,
      item: getAbsoluteUrl(item.pageId, locale),
    })),
  };
}

export function buildHowToSchema(
  howTo: ToolPageContent['howTo'],
  pageId: ToolPageId,
  locale: Locale
): JsonLdThing {
  const url = getAbsoluteUrl(pageId, locale);
  return {
    '@context': 'https://schema.org',
    '@type': 'HowTo',
    name: howTo.title,
    description: howTo.description,
    inLanguage: LOCALE_META[locale].htmlLang,
    step: howTo.steps.map((step, idx) => ({
      '@type': 'HowToStep',
      position: idx + 1,
      name: step.name,
      text: step.text,
      url: `${url}#step-${idx + 1}`,
    })),
  };
}
