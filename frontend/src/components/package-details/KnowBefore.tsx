import type { KnowBeforeTopic } from "@/features/packages/types/package-details.types";
import { FoldingSection } from "./FoldingSection";

export function KnowBefore({ topics }: { topics: KnowBeforeTopic[] }) {
  return (
    <FoldingSection
      id="know-before"
      title="Know Before You Go"
      parts={topics.map(({ title, text }) => ({
        title,
        // Cleaned in lib/content/article-html.ts. The spacing is tighter than in a blog post.
        content: <div className="article [&_h3]:mt-7 [&_li+li]:mt-1.5 [&>*+*]:mt-4 [&>h3+*]:mt-2 max-sm:[&_td]:min-w-24 max-sm:[&_td]:px-2 max-sm:[&_td]:text-sm max-sm:[&_th]:min-w-24 max-sm:[&_th]:px-2 max-sm:[&_th]:text-sm" dangerouslySetInnerHTML={{ __html: text }} />,
      }))}
    />
  );
}
