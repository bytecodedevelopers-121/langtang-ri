import Link from "next/link";
import { Container } from "@/components/ui/Container";
import { breadcrumbJsonLd, serializeJsonLd } from "@/lib/seo/structured-data";

/** For pages with no photo banner: a dark strip behind the site header, then the breadcrumb. The last crumb is this page. */
export function BreadcrumbBar({ crumbs }: { crumbs: { label: string; path: string }[] }) {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: serializeJsonLd(breadcrumbJsonLd(crumbs)) }} />
      <div className="h-[70px] bg-ink print:hidden" />
      <nav aria-label="Breadcrumb" className="border-b border-line bg-surface py-[18px] text-sm text-ink print:hidden">
        <Container>
          <ol className="flex flex-wrap gap-x-2 gap-y-1">
            {crumbs.map((crumb, index) =>
              index === crumbs.length - 1 ? (
                <li key={crumb.path} aria-current="page" className="min-w-0 break-words">{crumb.label}</li>
              ) : (
                <li key={crumb.path} className="flex gap-2">
                  <Link href={crumb.path} className="hover:text-brand hover:underline">{crumb.label}</Link>
                  <span aria-hidden="true">/</span>
                </li>
              ),
            )}
          </ol>
        </Container>
      </nav>
    </>
  );
}
