import type { ReactNode } from "react";
import { Link } from "react-router-dom";
import { PageCard } from "@/components/layout/PageCard";
import { Skeleton } from "@/components/ui/Skeleton";
import { getErrorMessage } from "@/lib/apiError";

interface DashboardPanelProps<T> {
  title: string;
  /** How many there are in all, when the panel shows only the first few. */
  total?: number;
  seeAll: string;
  query: { isLoading: boolean; error: unknown };
  items: T[] | undefined;
  emptyMessage: string;
  children: (item: T) => ReactNode;
}

/** A short list with a link to the full one. */
export function DashboardPanel<T>({ title, total = 0, seeAll, query, items, emptyMessage, children }: DashboardPanelProps<T>) {
  return (
    <PageCard padding="sm">
      <section aria-label={title}>
        <div className="mb-2 flex items-center justify-between gap-3">
          <h2 className="text-base font-semibold text-gray-900">
            {title}
            {total > 0 && <span className="ml-2 font-normal text-gray-500 tabular-nums">{total}</span>}
          </h2>
          <Link to={seeAll} className="text-sm font-medium text-primary hover:underline" aria-label={`See all: ${title}`}>See all</Link>
        </div>
        {query.isLoading ? (
          <Skeleton className="h-12 w-full" count={3} />
        ) : items?.length ? (
          <ul className="divide-y divide-gray-100">{items.map(children)}</ul>
        ) : (
          <p className="py-6 text-center text-sm text-gray-500">{query.error ? getErrorMessage(query.error) : emptyMessage}</p>
        )}
      </section>
    </PageCard>
  );
}

interface DashboardRowProps {
  to: string;
  title: string;
  detail: string;
  /** On the right. */
  children: ReactNode;
}

export function DashboardRow({ to, title, detail, children }: DashboardRowProps) {
  return (
    <li>
      <Link to={to} className="-mx-2 flex items-center justify-between gap-4 rounded-lg px-2 py-2.5 text-sm hover:bg-gray-50">
        <span className="min-w-0">
          <span className="block truncate font-medium text-gray-900">{title}</span>
          <span className="block truncate text-gray-500">{detail}</span>
        </span>
        <span className="shrink-0 text-right text-gray-500">{children}</span>
      </Link>
    </li>
  );
}
