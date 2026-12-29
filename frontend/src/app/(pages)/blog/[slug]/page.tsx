import { CalendarDays, UserPen } from "lucide-react";
import type { Metadata } from "next";
import Image from "next/image";
import { ArticleContents } from "@/components/blog/ArticleContents";
import { BlogCard } from "@/components/blog/BlogCard";
import { BreadcrumbBar } from "@/components/sections/BreadcrumbBar";
import { Container } from "@/components/ui/Container";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { routes } from "@/config/routes";
import { getBlogArticle, getBlogs, getRelatedBlogs } from "@/features/blogs/api/get-blogs";
import { formatDate } from "@/lib/format";
import { redirectOrNotFound } from "@/lib/seo/redirect-or-not-found";
import { articleJsonLd, serializeJsonLd } from "@/lib/seo/structured-data";

type ArticlePageProps = PageProps<"/blog/[slug]">;

async function findArticle({ params }: ArticlePageProps) {
  const { slug } = await params;
  return (await getBlogArticle(slug)) ?? redirectOrNotFound(routes.blogPost(slug));
}

export async function generateStaticParams() {
  return (await getBlogs()).map(({ slug }) => ({ slug }));
}

export async function generateMetadata(props: ArticlePageProps): Promise<Metadata> {
  const { title, abstract, metaTitle, metaDescription, banner, date, updatedAt, authors } = await findArticle(props);
  const description = metaDescription || abstract;
  return {
    title: metaTitle || title,
    ...(description && { description }),
    openGraph: { type: "article", publishedTime: date, modifiedTime: updatedAt, authors, ...(banner && { images: [banner] }) },
  };
}

export default async function ArticlePage(props: ArticlePageProps) {
  const article = await findArticle(props);
  const { slug, title, date, authors, banner, html, headings } = article;
  const related = await getRelatedBlogs(article);

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: serializeJsonLd(articleJsonLd(article)) }} />
      <BreadcrumbBar
        crumbs={[
          { label: "Home", path: routes.home },
          { label: "Blogs", path: routes.blog },
          { label: title, path: routes.blogPost(slug) },
        ]}
      />
      <Container className="pt-10 pb-20 lg:pt-12">
        <article className="grid gap-x-[29px] gap-y-10 lg:grid-cols-[312px_minmax(0,1fr)]">
          <header className="min-w-0 lg:col-start-2">
            <h1 className="font-display text-4xl leading-[1.2] break-words text-ink md:text-5xl">{title}</h1>
            <div className="mt-4 flex flex-wrap gap-x-5 gap-y-2 text-sm">
              {authors.length > 0 && (
                <p className="flex items-center gap-3"><UserPen aria-hidden="true" strokeWidth={1.5} className="size-6 shrink-0 text-ink" /><span className="sr-only">By </span>{authors.join(", ")}</p>
              )}
              <p className="flex items-center gap-3"><CalendarDays aria-hidden="true" strokeWidth={1.25} className="size-6 shrink-0 text-ink" /><time dateTime={date}>{formatDate(date)}</time></p>
            </div>
          </header>
          <aside className="min-w-0 print:hidden"><ArticleContents headings={headings} /></aside>
          <div className="min-w-0">
            {banner && (
              <div className="relative mb-[27px] aspect-[977/437] overflow-hidden rounded-[20px] bg-line">
                <Image src={banner} alt="" fill preload sizes="(min-width: 1024px) 977px, 100vw" className="object-cover" />
              </div>
            )}
            {/* Cleaned in lib/content/article-html.ts. */}
            <div className="article" dangerouslySetInnerHTML={{ __html: html }} />
          </div>
        </article>
      </Container>
      {related.length > 0 && (
        <section className="pt-4 pb-20 print:hidden">
          <Container>
            <SectionHeading title="Other Related Blogs">More stories, travel tips and trekking advice from our team.</SectionHeading>
            <ul className="mt-12 grid gap-x-6 gap-y-12 md:grid-cols-2 lg:mt-16 lg:grid-cols-3">
              {related.map((post) => <li key={post.slug} className="min-w-0"><BlogCard post={post} /></li>)}
            </ul>
          </Container>
        </section>
      )}
    </>
  );
}
