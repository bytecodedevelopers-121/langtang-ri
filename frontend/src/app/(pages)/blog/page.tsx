import { BlogListing } from "@/components/blog/BlogListing";
import { PageHero } from "@/components/sections/PageHero";
import { routes } from "@/config/routes";
import { getBlogs } from "@/features/blogs/api/get-blogs";
import { fixedPageMetadata } from "@/lib/seo/page-metadata";

export const generateMetadata = () => fixedPageMetadata("/blog");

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
