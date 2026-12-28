"use client";

import { usePathname, useSearchParams } from "next/navigation";
import { Suspense } from "react";
import { Container } from "@/components/ui/Container";
import { browsePosts, countCategories, PAGE_SIZE, type BlogFilters } from "@/features/blogs/lib/browse-posts";
import type { BlogPost } from "@/features/blogs/types/blog.types";
import { BlogCard } from "./BlogCard";
import { BlogFilterBar } from "./BlogFilterBar";
import { Pagination } from "./Pagination";

const noFilters: BlogFilters = { category: "", search: "", sort: "newest" };

/** The address with some of its parts changed. Empty ones are left out. */
function withParams(pathname: string, current: string, changes: Record<string, string>) {
  const params = new URLSearchParams(current);
  for (const [key, value] of Object.entries(changes)) {
    if (value) params.set(key, value);
    else params.delete(key);
  }
  const query = params.toString();
  return query ? `${pathname}?${query}` : pathname;
}

/**
 * All the articles, with the filters and page number kept in the page address so a list can be shared or bookmarked.
 * The built page is the same for everyone and holds the first page of them; the browser then applies the address.
 */
export function BlogListing({ posts }: { posts: BlogPost[] }) {
  return (
    <section id="articles" className="py-12">
      <Container>
        <h2 className="sr-only">Articles</h2>
        <Suspense fallback={<Articles posts={posts} filters={noFilters} page={1} hrefFor={(page) => `?page=${page}`} />}>
          <ArticlesFromAddress posts={posts} />
        </Suspense>
      </Container>
    </section>
  );
}

function ArticlesFromAddress({ posts }: { posts: BlogPost[] }) {
  const params = useSearchParams();
  const pathname = usePathname();
  const filters: BlogFilters = {
    category: params.get("category") ?? "",
    search: params.get("search") ?? "",
    sort: params.get("sort") === "oldest" ? "oldest" : "newest",
  };

  // Read from the window, because a search arrives a moment after the typing. A new list starts at its first page.
  const onFilter = ({ sort, ...changes }: Partial<BlogFilters>) => {
    const next = { ...changes, ...(sort && { sort: sort === "oldest" ? sort : "" }), page: "" };
    window.history.replaceState(null, "", withParams(pathname, window.location.search, next));
  };

  return (
    <Articles
      posts={posts}
      filters={filters}
      page={Number(params.get("page")) || 1}
      hrefFor={(page) => `${withParams(pathname, params.toString(), { page: page > 1 ? String(page) : "" })}#articles`}
      onFilter={onFilter}
    />
  );
}

interface ArticlesProps {
  posts: BlogPost[];
  filters: BlogFilters;
  page: number;
  hrefFor: (page: number) => string;
  /** Left out until the browser has read the address: a choice made before then would be lost. */
  onFilter?: (changes: Partial<BlogFilters>) => void;
}

function Articles({ posts, filters, page, hrefFor, onFilter }: ArticlesProps) {
  const found = browsePosts(posts, filters);
  const totalPages = Math.max(1, Math.ceil(found.length / PAGE_SIZE));
  const current = Math.min(totalPages, Math.max(1, Math.trunc(page)));
  const visible = found.slice((current - 1) * PAGE_SIZE, current * PAGE_SIZE);

  return (
    <>
      <BlogFilterBar
        filters={filters}
        categories={countCategories(posts)}
        total={posts.length}
        shown={found.length}
        disabled={!onFilter}
        onChange={(changes) => onFilter?.(changes)}
      />
      {visible.length > 0 ? (
        <ul className="mt-12 grid gap-x-6 gap-y-12 md:grid-cols-2 lg:mt-16 lg:grid-cols-3 lg:gap-y-[34px]">
          {visible.map((post) => <li key={post.slug} className="min-w-0"><BlogCard post={post} /></li>)}
        </ul>
      ) : (
        <p className="py-20 text-center text-lg text-body">
          {posts.length > 0 ? "No articles match. Try another word or category." : "Our first articles will be published here soon."}
        </p>
      )}
      <Pagination current={current} total={totalPages} hrefFor={hrefFor} />
    </>
  );
}
