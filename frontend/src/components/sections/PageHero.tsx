import Image from "next/image";
import Link from "next/link";
import { Container } from "@/components/ui/Container";
import { routes } from "@/config/routes";
import { breadcrumbJsonLd, serializeJsonLd } from "@/lib/seo/structured-data";

interface PageHeroProps {
  title: string;
  /** Shorter name for the breadcrumb, when the title is a long one. */
  breadcrumb?: string;
  description: string;
  image: string;
  /** This page's own address, for the breadcrumb. */
  path: string;
  /** The page above this one, when that isn't the home page. */
  parent?: { label: string; path: string };
}

/** The photo banner at the top of inner pages. */
export function PageHero({ title, breadcrumb = title, description, image, path, parent }: PageHeroProps) {
  const crumbs = [{ label: "Home", path: routes.home }, ...(parent ? [parent] : []), { label: breadcrumb, path }];

  return (
    <section className="relative flex min-h-[480px] overflow-hidden bg-ink text-surface lg:min-h-[550px]">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: serializeJsonLd(breadcrumbJsonLd(crumbs)) }} />
      <Image src={image} alt="" fill preload sizes="100vw" className="object-cover" />
      <div className="absolute inset-0 bg-linear-to-r from-[#060b13]/90 via-[#060b13]/65 via-40% to-[#060b13]/10" />
      <Container className="relative flex flex-col justify-between gap-16 pt-[100px] pb-16">
        <nav aria-label="Breadcrumb">
          <ol className="flex flex-wrap gap-2 text-sm">
            {crumbs.slice(0, -1).map((crumb) => (
              <li key={crumb.path} className="flex gap-2">
                <Link href={crumb.path} className="hover:underline">{crumb.label}</Link>
                <span aria-hidden="true">/</span>
              </li>
            ))}
            <li aria-current="page">{breadcrumb}</li>
          </ol>
        </nav>
        <div>
          <h1 className="font-display text-5xl leading-[1.2] break-words sm:text-[64px]">{title}</h1>
          {description && <p className="mt-4 max-w-[540px] text-lg leading-6">{description}</p>}
        </div>
      </Container>
    </section>
  );
}
