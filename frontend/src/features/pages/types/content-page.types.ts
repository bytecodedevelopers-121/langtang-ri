import type { ArticleBody } from "@/lib/content/article-html";

/** A page written in the admin under Pages. */
export interface ContentPage extends ArticleBody {
  title: string;
  metaTitle: string;
  metaDescription: string;
}
