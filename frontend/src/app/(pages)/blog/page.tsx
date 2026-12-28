import type { Metadata } from "next";
import { BlogListing } from "@/components/blog/BlogListing";
import { PageHero } from "@/components/sections/PageHero";
import { routes } from "@/config/routes";
import { getBlogs } from "@/features/blogs/api/get-blogs";

export const metadata: Metadata = {
  title: "Blogs",
  description: "Trekking guides, packing advice, permits, seasons and mountain culture from the team at Langtang Ri Trekking & Expedition.",
};

export default async function BlogPage() {
  return (
    <>
      <PageHero
        title="Blogs"
        description="Unforgettable travel experiences in the Himalayas, guided by the people who call them home."
        image="/images/blog/hero.webp"
        path={routes.blog}
      />
      <BlogListing posts={await getBlogs()} />
    </>
  );
}
