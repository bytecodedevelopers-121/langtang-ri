import { BlogCard } from "@/components/blog/BlogCard";
import { ButtonLink } from "@/components/ui/Button";
import { Container } from "@/components/ui/Container";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { routes } from "@/config/routes";
import { getLatestBlogs } from "@/features/blogs/api/get-blogs";
import type { HomeSections } from "@/features/site-pages/types/home.types";

export async function LatestBlogs({ heading, intro, buttonLabel }: HomeSections["blogs"]) {
  const posts = await getLatestBlogs();
  if (posts.length === 0) return null;

  return (
    <section id="blogs" className="py-10">
      <Container>
        <div className="flex flex-wrap items-end justify-between gap-6">
          <SectionHeading title={heading} align="left">{intro}</SectionHeading>
          <ButtonLink href={routes.blog} arrow>{buttonLabel}</ButtonLink>
        </div>
        <ul className="mt-10 grid gap-x-6 gap-y-12 md:grid-cols-2 lg:grid-cols-3">
          {posts.map((post) => <li key={post.slug} className="min-w-0"><BlogCard post={post} /></li>)}
        </ul>
      </Container>
    </section>
  );
}
