import { ContentsBox } from "@/components/sections/ContentsBox";
import { PageHero } from "@/components/sections/PageHero";
import { Container } from "@/components/ui/Container";
import type { ContentPage } from "@/features/pages/types/content-page.types";

interface ContentPageViewProps {
  page: ContentPage;
  hero: { title: string; description: string; image: string; path: string };
  /** Smaller headings, for a text with many short sections. */
  hasShortSections?: boolean;
}

/** A long text from the admin's Pages, with links to its sections beside it. A quote shows as a boxed note. */
export function ContentPageView({ page: { title, html, headings }, hero, hasShortSections = false }: ContentPageViewProps) {
  return (
    <>
      <PageHero {...hero} />
      <section className="bg-surface pt-10 pb-20 print:bg-white">
        <Container className="grid gap-x-[34px] gap-y-10 lg:grid-cols-[301px_minmax(0,1fr)]">
          <aside className="min-w-0 print:hidden">
            <ContentsBox title="On this page" headings={headings} />
          </aside>
          <div className="min-w-0 text-ink">
            <h2 className="font-display text-4xl leading-[1.2] break-words md:text-[40px]">{title}</h2>
            {/* Cleaned in lib/content/article-html.ts. */}
            <div
              className={[
                "article mt-7 [&_h2]:mt-10",
                hasShortSections
                  ? "[&_h2]:font-serif [&_h2]:text-2xl [&_h2]:font-semibold [&_li+li]:mt-3"
                  : "[&_h3]:mt-8 [&_h3]:font-serif [&_h3]:text-2xl [&_h3]:font-semibold [&_h3]:text-ink [&_h3+*]:mt-4 [&_h4]:text-lg [&_h4+*]:mt-2 [&_li+li]:mt-1",
                "[&_blockquote]:mt-10 [&_blockquote]:rounded-[20px] [&_blockquote]:border [&_blockquote]:border-line [&_blockquote]:px-6 [&_blockquote]:py-4 [&_blockquote]:not-italic sm:[&_blockquote]:px-10",
                "[&_blockquote_h2]:mt-0 [&_blockquote_h2]:font-display [&_blockquote_h2]:text-xl [&_blockquote_h2]:font-light [&_blockquote_h2]:text-[#b45309]",
              ].join(" ")}
              dangerouslySetInnerHTML={{ __html: html }}
            />
          </div>
        </Container>
      </section>
    </>
  );
}
