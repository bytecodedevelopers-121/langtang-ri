/** What a card in the list needs. */
export interface BlogPost {
  slug: string;
  title: string;
  abstract: string;
  /** ISO date. */
  date: string;
  image: string | null;
  readingMinutes: number;
  isFeatured: boolean;
  categories: string[];
}

/** A post with everything its own page shows. */
export interface BlogArticle extends BlogPost {
  /** Cleaned HTML. Every main heading has the `id` listed in `headings`. */
  html: string;
  headings: { id: string; text: string }[];
  authors: string[];
  banner: string | null;
  updatedAt: string;
  metaTitle: string;
  metaDescription: string;
}
