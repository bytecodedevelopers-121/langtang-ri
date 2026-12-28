import Image from "next/image";
import Link from "next/link";
import { ButtonLink } from "@/components/ui/Button";
import { routes } from "@/config/routes";
import type { BlogPost } from "@/features/blogs/types/blog.types";
import { formatDate } from "@/lib/format";

export function BlogCard({ post }: { post: BlogPost }) {
  return (
    <article className="flex h-full flex-col items-start">
      <div className="relative h-[350px] w-full overflow-hidden rounded-2xl bg-blush">
        {post.image && <Image src={post.image} alt="" fill sizes="(min-width: 1024px) 424px, (min-width: 768px) 50vw, 100vw" className="object-cover" />}
      </div>
      <p className="mt-9 text-sm text-muted">
        <time dateTime={post.date}>{formatDate(post.date)}</time>
        <span aria-hidden="true" className="mx-3">|</span>
        {post.readingMinutes} min read
      </p>
      <h3 className="mt-3 mb-8 line-clamp-3 max-w-full font-serif text-2xl leading-8 font-semibold break-words text-ink">
        <Link href={routes.blogPost(post.slug)} prefetch={false} className="hover:text-brand">{post.title}</Link>
      </h3>
      <ButtonLink href={routes.blogPost(post.slug)} variant="outline" arrow aria-label={`Read More: ${post.title}`} className="mt-auto">Read More</ButtonLink>
    </article>
  );
}
