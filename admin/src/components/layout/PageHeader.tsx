import type { ReactNode } from "react";
import { Link } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import { Skeleton } from "@/components/ui/Skeleton";

interface Breadcrumb {
  label: string;
  href?: string;
}

interface PageHeaderProps {
  title: string;
  breadcrumbs?: Breadcrumb[];
  action?: ReactNode;
  backHref?: string;
  isLoading?: boolean;
  /** Next to the title, such as whether it is published. */
  badge?: ReactNode;
  /** Small print under the title. */
  note?: ReactNode;
}

export function PageHeader({ title, breadcrumbs, action, backHref, isLoading, badge, note }: PageHeaderProps) {
  const hasBreadcrumbRow = backHref || (breadcrumbs && breadcrumbs.length > 0);

  return (
    <div className="mb-6">
      {hasBreadcrumbRow && (
        <div className="mb-1.5 flex items-center gap-2 text-sm text-gray-500">
          {backHref && (
            <Link
              to={backHref}
              aria-label="Back"
              className="inline-flex items-center text-gray-400 hover:text-gray-600"
            >
              <ArrowLeft className="h-4 w-4" />
            </Link>
          )}
          {breadcrumbs && breadcrumbs.length > 0 && (
            <nav aria-label="Breadcrumb" className="flex min-w-0 items-center gap-1.5">
              {breadcrumbs.map((crumb, i) => (
                <span key={i} className="flex items-center gap-1.5">
                  {crumb.href ? (
                    <Link to={crumb.href} className="hover:text-gray-700">
                      {crumb.label}
                    </Link>
                  ) : (
                    <span className="text-gray-700">{crumb.label}</span>
                  )}
                  {i < breadcrumbs.length - 1 && <span className="text-gray-300">/</span>}
                </span>
              ))}
            </nav>
          )}
        </div>
      )}

      <div className="flex flex-wrap items-center justify-between gap-3">
        {isLoading ? (
          <Skeleton className="h-8 w-48" />
        ) : (
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
              <h1 className="min-w-0 text-2xl font-bold break-words text-gray-900">{title}</h1>
              {badge}
            </div>
            {note && <p className="mt-1 text-xs text-gray-500">{note}</p>}
          </div>
        )}
        {action && <div className="flex flex-wrap items-center gap-2">{action}</div>}
      </div>
    </div>
  );
}
