import { siteConfig } from "@/config/site";
import { routes } from "@/config/routes";
import type { BlogArticle } from "@/features/blogs/types/blog.types";
import type { Faq } from "@/features/faqs/types/faq.types";
import type { SiteSettings } from "@/features/site-settings/types/site-settings.types";
import { env } from "@/lib/env";

/** Escapes `<` so CMS text can't close the script tag. */
export const serializeJsonLd = (data: object): string => JSON.stringify(data).replace(/</g, "\\u003c");

export const organizationJsonLd = (settings: SiteSettings) => ({
  "@context": "https://schema.org",
  "@type": "TravelAgency",
  name: siteConfig.name,
  url: env.SITE_URL,
  logo: `${env.SITE_URL}/images/logos/langtang-ri.png`,
  description: siteConfig.description,
  ...(settings.email && { email: settings.email }),
  ...(settings.phone && { telephone: settings.phone }),
  ...(settings.address && { address: settings.address }),
  ...(settings.socialLinks.length > 0 && { sameAs: settings.socialLinks.map((link) => link.href) }),
});

/** `path` is relative to the site, e.g. "/about". */
export const breadcrumbJsonLd = (crumbs: { label: string; path: string }[]) => ({
  "@context": "https://schema.org",
  "@type": "BreadcrumbList",
  itemListElement: crumbs.map((crumb, index) => ({
    "@type": "ListItem",
    position: index + 1,
    name: crumb.label,
    item: `${env.SITE_URL}${crumb.path}`,
  })),
});

export const articleJsonLd = ({ slug, title, abstract, date, updatedAt, banner, authors }: BlogArticle) => ({
  "@context": "https://schema.org",
  "@type": "BlogPosting",
  headline: title,
  ...(abstract && { description: abstract }),
  ...(banner && { image: new URL(banner, env.SITE_URL).href }),
  datePublished: date,
  dateModified: updatedAt,
  author: authors.length > 0 ? authors.map((name) => ({ "@type": "Person", name })) : { "@type": "Organization", name: siteConfig.name },
  publisher: { "@type": "Organization", name: siteConfig.name },
  mainEntityOfPage: `${env.SITE_URL}${routes.blogPost(slug)}`,
});

export const faqJsonLd = (faqs: Faq[]) => ({
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: faqs.map((faq) => ({
    "@type": "Question",
    name: faq.question,
    acceptedAnswer: { "@type": "Answer", text: faq.answer },
  })),
});
