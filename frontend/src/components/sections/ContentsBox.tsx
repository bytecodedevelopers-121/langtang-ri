import { ArrowRight } from "lucide-react";
import type { ReactNode } from "react";
import type { ArticleHeading } from "@/lib/content/article-html";

interface ContentsBoxProps {
  title: string;
  headings: ArticleHeading[];
  /** Shown below the links. */
  children?: ReactNode;
}

/** Links to a long text's main headings. Stays in view beside the text on wide screens. */
export function ContentsBox({ title, headings, children }: ContentsBoxProps) {
  return (
    <div className="rounded-2xl border border-line bg-blush p-6 text-sm lg:sticky lg:top-[94px] lg:max-h-[calc(100dvh-118px)] lg:overflow-y-auto">
      {headings.length > 0 && (
        <nav aria-label={title} className={children ? "mb-3 border-b border-line pb-2" : undefined}>
          <h2 className="font-display text-xl font-light text-brand">{title}</h2>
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
      {children}
    </div>
  );
}
