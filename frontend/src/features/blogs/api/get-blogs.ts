import "server-only";
import { apiGet, ApiStatusError } from "@/lib/api/api-client";
import { prepareArticle } from "@/lib/content/article-html";
import { sampleContent } from "@/lib/sample-content";
import type { Paginated } from "@/types/api.types";
import { sampleArticle, samplePosts } from "../data/sample-posts";
import type { BlogArticle, BlogPost } from "../types/blog.types";

/** Mirrors the public fields in backend/src/modules/blog/blog.repository.ts. */
interface ApiPost {
  slug: string | null;
  title: string;
  abstract: string | null;
  blogDate: string;
  imageUrl: string | null;
  readingMinutes: number;
  isFeatured: boolean;
  categories: { title: string }[];
}

interface ApiArticle extends ApiPost {
  content: string;
  updatedAt: string;
  bannerUrl: string | null;
  authors: { name: string }[];
  meta: { metaTitle: string | null; metaDescription: string | null } | null;
}

const options = { tags: ["blogs"] };
const getPage = (page: number) => apiGet<Paginated<ApiPost>>(`/blogs?perPage=100&page=${page}`, options);

const toPost = ({ slug, title, abstract, blogDate, imageUrl, readingMinutes, isFeatured, categories }: ApiPost): BlogPost => ({
  slug: slug ?? "",
  title,
  abstract: abstract ?? "",
  date: blogDate,
  image: imageUrl,
  readingMinutes,
  isFeatured,
  categories: categories.map((category) => category.title),
});

/** Every published post, newest first. Shows samples until the first one is published. */
export async function getBlogs(): Promise<BlogPost[]> {
  try {
    const first = await getPage(1);
    const rest = await Promise.all(Array.from({ length: Math.max(0, first.meta.totalPages - 1) }, (_, index) => getPage(index + 2)));
    const items = [first, ...rest].flatMap((page) => page.items);
    // Without an address of its own, a post can't be opened.
    return items.length > 0 ? items.map(toPost).filter(({ slug }) => slug) : sampleContent(samplePosts);
  } catch (error) {
    console.error(`[api] ${error instanceof Error ? error.message : String(error)}`);
    return sampleContent(samplePosts);
  }
}

/** For the home page: the ones ticked "Feature" in the admin first, then the newest. */
export async function getLatestBlogs(limit = 3): Promise<BlogPost[]> {
  return (await getBlogs()).toSorted((a, b) => Number(b.isFeatured) - Number(a.isFeatured)).slice(0, limit);
}

function toSampleArticle(post: BlogPost): BlogArticle {
  const article = sampleArticle(post);
  return { ...article, ...prepareArticle(article.html) };
}

/**
 * One post, or null when there is none at that address. Any other failure throws, so that a short
 * API outage leaves the last good copy of the page in place instead of a "not found".
 */
export async function getBlogArticle(slug: string): Promise<BlogArticle | null> {
  if ((await getBlogs()).includes(samplePosts[0]!)) {
    const sample = samplePosts.find((post) => post.slug === slug);
    return sample ? toSampleArticle(sample) : null;
  }
  try {
    const article = await apiGet<ApiArticle>(`/blogs/${encodeURIComponent(slug)}`, options);
    return {
      ...toPost(article),
      ...prepareArticle(article.content),
      authors: article.authors.map(({ name }) => name),
      banner: article.bannerUrl,
      updatedAt: article.updatedAt,
      metaTitle: article.meta?.metaTitle ?? "",
      metaDescription: article.meta?.metaDescription ?? "",
    };
  } catch (error) {
    if (error instanceof ApiStatusError && error.status === 404) return null;
    throw error;
  }
}

/** Other posts to read next: the most categories in common first, then the newest. */
export async function getRelatedBlogs({ slug, categories }: BlogPost, limit = 3): Promise<BlogPost[]> {
  const shared = (post: BlogPost) => post.categories.filter((category) => categories.includes(category)).length;
  return (await getBlogs())
    .filter((post) => post.slug !== slug)
    .toSorted((a, b) => shared(b) - shared(a))
    .slice(0, limit);
}
