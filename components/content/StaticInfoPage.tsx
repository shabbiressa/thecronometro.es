import { LAST_UPDATED_ISO, LOCALE_META, type Locale } from '@/lib/i18n/config';
import type { Dictionary } from '@/lib/i18n/types';
import { Breadcrumbs } from '@/components/seo/Breadcrumbs';
import { ContactForm } from './ContactForm';

interface StaticInfoPageProps {
  locale: Locale;
  pageId: 'about' | 'contact' | 'privacy' | 'terms';
  dict: Dictionary;
}

export function StaticInfoPage({ locale, pageId, dict }: StaticInfoPageProps) {
  const content = dict.info[pageId];
  const localeMeta = LOCALE_META[locale];

  return (
    <div className="mx-auto max-w-3xl px-4 py-8 sm:px-6">
      <Breadcrumbs
        locale={locale}
        items={[
          { label: dict.site.homeBreadcrumb, pageId: 'home' },
          { label: content.breadcrumbLabel, pageId },
        ]}
      />

      <h1 className="text-2xl font-bold tracking-tight text-slate-950 dark:text-white sm:text-3xl">
        {content.h1}
      </h1>
      <p className="mt-3 text-base leading-relaxed text-slate-600 dark:text-slate-300">
        {content.lead}
      </p>

      <div className="mt-8 space-y-8 border-t border-slate-200 pt-8 dark:border-slate-800">
        {content.sections.map((section) => (
          <section key={section.heading}>
            <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100 sm:text-xl">
              {section.heading}
            </h2>
            <div className="mt-3 space-y-3 text-sm leading-relaxed text-slate-700 dark:text-slate-300 sm:text-base">
              {section.paragraphs.map((p) => (
                <p key={p}>{p}</p>
              ))}
            </div>
          </section>
        ))}
      </div>

      {pageId === 'contact' && <ContactForm labels={dict.contactForm} />}

      <p className="mt-10 border-t border-slate-200 pt-5 text-xs text-slate-500 dark:border-slate-800 dark:text-slate-400">
        {dict.site.updatedLabel}:{' '}
        <time dateTime={LAST_UPDATED_ISO}>{localeMeta.updatedDisplay}</time> · {dict.site.authorLine}
      </p>
    </div>
  );
}
