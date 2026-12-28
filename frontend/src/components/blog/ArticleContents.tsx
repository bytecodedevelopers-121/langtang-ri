import { ArrowLeft, ArrowRight } from "lucide-react";
import Link from "next/link";
import { routes } from "@/config/routes";
import type { BlogArticle } from "@/features/blogs/types/blog.types";

/** Links to the article's main headings. Stays in view beside the text on wide screens. */
export function ArticleContents({ headings }: { headings: BlogArticle["headings"] }) {
  return (
    <div className="rounded-2xl border border-line bg-blush p-6 text-sm lg:sticky lg:top-[94px] lg:max-h-[calc(100dvh-118px)] lg:overflow-y-auto">
      {headings.length > 0 && (
        <nav aria-label="Blog content" className="mb-3 border-b border-line pb-2">
          <h2 className="font-display text-xl font-light text-brand">Blog Content</h2>
          <ul className="mt-2.5">
            {headings.map(({ id, text }) => (
              <li key={id}>
                <a href={`#${id}`} className="flex items-center justify-between gap-4 py-[11px] text-muted hover:text-brand">
                  <span className="min-w-0 break-words">{text}</span>
                  <ArrowRight aria-hidden="true" className="size-4 shrink-0 text-ink" />
                </a>
              </li>
            ))}
          </ul>
        </nav>
      )}
      <Link href={routes.blog} className="inline-flex items-center gap-1.5 text-xs font-bold text-brand hover:underline">
        <ArrowLeft aria-hidden="true" className="size-3.5" />
        Back to Blog page
      </Link>
    </div>
  );
}
