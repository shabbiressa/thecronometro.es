import { ChevronDown } from 'lucide-react';
import { LAST_UPDATED_ISO, LOCALE_META, type Locale } from '@/lib/i18n/config';
import { getLocalizedPath, type ToolPageId } from '@/lib/i18n/routes';
import type { Dictionary } from '@/lib/i18n/types';
import { AdSlot } from '@/components/seo/AdSlot';
import { RelatedTools } from './RelatedTools';

interface ToolAeoContentProps {
  locale: Locale;
  pageId: ToolPageId;
  dict: Dictionary;
}

export function ToolAeoContent({ locale, pageId, dict }: ToolAeoContentProps) {
  const content = dict.tools[pageId];
  const localeMeta = LOCALE_META[locale];

  return (
    <div className="mt-8 space-y-12">
      {/* 1. Direct Answer AEO Block immediately after the tool */}
      <section
        aria-labelledby="aeo-direct-answer"
        className="rounded-xl border border-slate-200 bg-slate-50/70 p-5 dark:border-slate-800 dark:bg-slate-900/50 sm:p-6"
      >
        <h2
          id="aeo-direct-answer"
          className="text-base font-bold text-slate-900 dark:text-slate-100 sm:text-lg"
        >
          {content.directAnswerTitle}
        </h2>
        <p className="mt-2 max-w-[75ch] text-sm leading-relaxed text-slate-700 dark:text-slate-300 sm:text-base">
          {content.directAnswer}
        </p>
      </section>

      {/* Disabled-by-default AdSlot (zero CLS) */}
      <AdSlot enabled={false} />

      {/* 2. HowTo Numbered Steps */}
      <section aria-labelledby="howto-heading" className="below-fold-section">
        <h2
          id="howto-heading"
          className="text-xl font-bold tracking-tight text-slate-900 dark:text-slate-100 sm:text-2xl"
        >
          {content.howTo.title}
        </h2>
        <p className="mt-2 max-w-[70ch] text-sm text-slate-600 dark:text-slate-400 sm:text-base">
          {content.howTo.description}
        </p>

        <ol className="mt-6 grid gap-4 sm:grid-cols-2">
          {content.howTo.steps.map((step, index) => (
            <li
              key={step.name}
              id={`step-${index + 1}`}
              className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#0f1623]"
            >
              <span className="font-mono text-xs font-semibold text-sky-600 tabular-nums dark:text-sky-400">
                0{index + 1}.
              </span>
              <h3 className="mt-1 text-base font-semibold text-slate-900 dark:text-slate-100">
                {step.name}
              </h3>
              <p className="mt-1.5 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                {step.text}
              </p>
            </li>
          ))}
        </ol>
      </section>

      {/* 3. Question-style H2 blocks with 40-60 word direct answers */}
      <section className="below-fold-section space-y-8">
        {content.qaBlocks.map((block) => (
          <article
            key={block.question}
            className="border-t border-slate-200 pt-7 dark:border-slate-800"
          >
            <h2 className="text-xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
              {block.question}
            </h2>
            <p className="mt-3 max-w-[75ch] text-base leading-relaxed text-slate-800 dark:text-slate-200">
              {block.directAnswer}
            </p>
            {block.detail && (
              <p className="mt-2.5 max-w-[75ch] text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                {block.detail}
              </p>
            )}
          </article>
        ))}
      </section>

      {/* 4. Comparison Table */}
      <section aria-labelledby="comparison-heading" className="below-fold-section">
        <h2
          id="comparison-heading"
          className="text-xl font-bold tracking-tight text-slate-900 dark:text-slate-100 sm:text-2xl"
        >
          {content.comparison.title}
        </h2>
        <div className="mt-4 overflow-x-auto rounded-xl border border-slate-200 dark:border-slate-800">
          <table className="w-full min-w-[540px] border-collapse text-left text-sm">
            <thead className="bg-slate-100 text-xs font-semibold text-slate-700 dark:bg-slate-900 dark:text-slate-200">
              <tr>
                {content.comparison.headers.map((header) => (
                  <th key={header} scope="col" className="px-4 py-3">
                    {header}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 bg-white tabular-nums dark:divide-slate-800 dark:bg-[#0f1623]">
              {content.comparison.rows.map((row) => (
                <tr key={row[0]}>
                  <th
                    scope="row"
                    className="px-4 py-3 font-semibold text-slate-900 dark:text-slate-100"
                  >
                    {row[0]}
                  </th>
                  <td className="px-4 py-3 text-slate-700 dark:text-slate-300">{row[1]}</td>
                  <td className="px-4 py-3 text-slate-700 dark:text-slate-300">{row[2]}</td>
                  <td className="px-4 py-3 text-slate-600 dark:text-slate-400">{row[3]}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* 5. Practical Use Cases */}
      <section aria-labelledby="use-cases-heading" className="below-fold-section">
        <h2
          id="use-cases-heading"
          className="text-xl font-bold tracking-tight text-slate-900 dark:text-slate-100 sm:text-2xl"
        >
          {content.useCases.title}
        </h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          {content.useCases.items.map((item) => (
            <div
              key={item.category}
              className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#0f1623]"
            >
              <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100">
                {item.category}
              </h3>
              <p className="mt-1.5 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                {item.tip}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* 6. Native <details>/<summary> FAQ Accordion (Zero JS) */}
      <section aria-labelledby="faq-heading" className="below-fold-section">
        <h2
          id="faq-heading"
          className="text-xl font-bold tracking-tight text-slate-900 dark:text-slate-100 sm:text-2xl"
        >
          {content.faqTitle}
        </h2>
        <div className="mt-4 divide-y divide-slate-200 rounded-xl border border-slate-200 bg-white dark:divide-slate-800 dark:border-slate-800 dark:bg-[#0f1623]">
          {content.faqs.map((faq) => (
            <details key={faq.question} className="group">
              <summary className="flex min-h-[48px] cursor-pointer list-none items-center justify-between gap-4 px-5 py-4 text-sm font-semibold text-slate-900 transition-colors hover:bg-slate-50 dark:text-slate-100 dark:hover:bg-slate-900/50 sm:text-base">
                <span>{faq.question}</span>
                <ChevronDown
                  className="h-4 w-4 shrink-0 text-slate-500 transition-transform duration-150 group-open:rotate-180"
                  aria-hidden="true"
                />
              </summary>
              <div className="px-5 pb-4 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                {faq.answer}
              </div>
            </details>
          ))}
        </div>
      </section>

      {/* 7. E-E-A-T Editorial & Last Updated Metadata */}
      <section className="below-fold-section border-t border-slate-200 pt-6 text-xs text-slate-600 dark:border-slate-800 dark:text-slate-400">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
          <span>
            {dict.site.updatedLabel}:{' '}
            <time dateTime={LAST_UPDATED_ISO} className="font-medium text-slate-800 dark:text-slate-200">
              {localeMeta.updatedDisplay}
            </time>
          </span>
          <span aria-hidden="true">·</span>
          <span>{dict.site.authorLine}</span>
          <span aria-hidden="true">·</span>
          <a
            href={getLocalizedPath('about', locale)}
            className="font-medium text-sky-600 hover:underline dark:text-sky-400"
          >
            {dict.site.aboutLinkText}
          </a>
        </div>
      </section>

      {/* Related Tools Internal Linking */}
      <RelatedTools locale={locale} currentPageId={pageId} dict={dict} />
    </div>
  );
}
