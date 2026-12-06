import { ArrowUpRight } from 'lucide-react';
import type { Locale } from '@/lib/i18n/config';
import { getLocalizedPath, TOOL_PAGE_IDS, type ToolPageId } from '@/lib/i18n/routes';
import type { Dictionary } from '@/lib/i18n/types';

interface RelatedToolsProps {
  locale: Locale;
  currentPageId: ToolPageId;
  dict: Dictionary;
}

export function RelatedTools({ locale, currentPageId, dict }: RelatedToolsProps) {
  const otherTools = TOOL_PAGE_IDS.filter((id) => id !== currentPageId);

  return (
    <section
      aria-labelledby="related-tools-heading"
      className="below-fold-section mt-14 border-t border-slate-200 pt-10 dark:border-slate-800"
    >
      <div className="max-w-2xl">
        <h2
          id="related-tools-heading"
          className="text-xl font-bold tracking-tight text-slate-900 dark:text-slate-100 sm:text-2xl"
        >
          {dict.site.relatedToolsTitle}
        </h2>
        <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
          {dict.site.relatedToolsSubtitle}
        </p>
      </div>

      <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {otherTools.map((toolId) => {
          const t = dict.tools[toolId];
          return (
            <a
              key={toolId}
              href={getLocalizedPath(toolId, locale)}
              className="group flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-4 transition-colors hover:border-sky-500/60 dark:border-slate-800 dark:bg-[#0f1623] dark:hover:border-sky-500/60"
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="text-sm font-semibold text-slate-900 group-hover:text-sky-600 dark:text-slate-100 dark:group-hover:text-sky-400">
                    {t.breadcrumbLabel}
                  </span>
                  <ArrowUpRight
                    className="h-4 w-4 shrink-0 text-slate-400 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-sky-500"
                    aria-hidden="true"
                  />
                </div>
                <p className="mt-1.5 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                  {t.ogSubtitle}
                </p>
              </div>
            </a>
          );
        })}
      </div>
    </section>
  );
}
