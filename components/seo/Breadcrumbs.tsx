import type { Locale } from '@/lib/i18n/config';
import { getLocalizedPath, type PageId } from '@/lib/i18n/routes';

export interface BreadcrumbItem {
  label: string;
  pageId: PageId;
}

export function Breadcrumbs({
  items,
  locale,
}: {
  items: BreadcrumbItem[];
  locale: Locale;
}) {
  return (
    <nav aria-label="Breadcrumb" className="mb-2 text-xs text-slate-500 dark:text-slate-400">
      <ol className="flex flex-wrap items-center gap-1.5">
        {items.map((item, idx) => {
          const isLast = idx === items.length - 1;
          return (
            <li key={item.pageId} className="inline-flex items-center gap-1.5">
              {idx > 0 && <span aria-hidden="true">/</span>}
              {isLast ? (
                <span aria-current="page" className="font-medium text-slate-800 dark:text-slate-200">
                  {item.label}
                </span>
              ) : (
                <a
                  href={getLocalizedPath(item.pageId, locale)}
                  className="hover:text-slate-900 hover:underline dark:hover:text-slate-100"
                >
                  {item.label}
                </a>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
