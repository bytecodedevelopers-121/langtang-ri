import type { BlogAuthor } from "./blog-author";
import type { Category } from "./category";

export interface BlogMeta {
  metaTitle: string | null;
  metaKeywords: string | null;
  metaDescription: string | null;
}

export interface Blog {
  id: string;
  title: string;
  abstract: string | null;
  content: string;
  blogDate: string;
  isActive: boolean;
  isFeatured: boolean;
  authors: BlogAuthor[];
  categories: Category[];
  slug: string | null;
  meta: BlogMeta | null;
  createdAt: string;
  updatedAt: string;
  deletedAt: string | null;
}

export interface BlogFormValues {
  title: string;
  slug?: string;
  abstract?: string;
  content: string;
  blogDate: string;
  isActive?: boolean;
  isFeatured?: boolean;
  authorIds?: string[];
  categoryIds?: string[];
  metaTitle?: string;
  metaKeywords?: string;
  metaDescription?: string;
}
