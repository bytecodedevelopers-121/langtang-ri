import Link from "next/link";
import { pageNumbers } from "@/features/blogs/lib/browse-posts";
import { cn } from "@/lib/utils";

const circle = "grid size-[51px] place-items-center rounded-full border text-sm";

export function Pagination({ current, total, hrefFor }: { current: number; total: number; hrefFor: (page: number) => string }) {
  if (total < 2) return null;

  return (
    <nav aria-label="Pages of articles" className="mt-[70px]">
      <ul className="flex flex-wrap items-end justify-center gap-3">
        {pageNumbers(current, total).map((page, index) => (
          <li key={page ?? `gap-${index}`}>
            {page === null ? (
              <span className="block pb-2 text-sm">…</span>
            ) : (
              <Link
                href={hrefFor(page)}
                prefetch={false}
                aria-label={`Page ${page}`}
                aria-current={page === current ? "page" : undefined}
                className={cn(circle, page === current ? "border-brand bg-brand text-white" : "border-line bg-surface text-body hover:border-brand hover:text-brand")}
              >
                {page}
              </Link>
            )}
          </li>
        ))}
      </ul>
    </nav>
  );
}
