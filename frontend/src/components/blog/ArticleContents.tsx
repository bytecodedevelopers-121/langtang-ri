import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import { ContentsBox } from "@/components/sections/ContentsBox";
import { routes } from "@/config/routes";
import type { ArticleHeading } from "@/lib/content/article-html";

export function ArticleContents({ headings }: { headings: ArticleHeading[] }) {
  return (
    <ContentsBox title="Blog Content" headings={headings}>
      <Link href={routes.blog} className="inline-flex items-center gap-1.5 text-xs font-bold text-brand hover:underline">
        <ArrowLeft aria-hidden="true" className="size-3.5" />
        Back to Blog page
      </Link>
    </ContentsBox>
  );
}
