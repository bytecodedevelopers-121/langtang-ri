import { BlogCard } from "@/components/blog/BlogCard";
import { ButtonLink } from "@/components/ui/Button";
import { Container } from "@/components/ui/Container";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { routes } from "@/config/routes";
import { getLatestBlogs } from "@/features/blogs/api/get-blogs";

export async function LatestBlogs() {
  const posts = await getLatestBlogs();
  if (posts.length === 0) return null;

  return (
    <section id="blogs" className="py-10">
      <Container>
        <div className="flex flex-wrap items-end justify-between gap-6">
          <SectionHeading title="Travel Trips & Blogs" align="left">
            Route notes, packing advice and stories from the trail, written by the people who walk it.
          </SectionHeading>
          <ButtonLink href={routes.blog} arrow>View All Blogs & Articles</ButtonLink>
        </div>
        <ul className="mt-10 grid gap-x-6 gap-y-12 md:grid-cols-2 lg:grid-cols-3">
          {posts.map((post) => <li key={post.slug} className="min-w-0"><BlogCard post={post} /></li>)}
        </ul>
      </Container>
    </section>
  );
}
