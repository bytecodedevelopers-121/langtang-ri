import { siteConfig } from "@/config/site";
import { routes } from "@/config/routes";
import type { BlogArticle } from "@/features/blogs/types/blog.types";
import type { Faq } from "@/features/faqs/types/faq.types";
import type { ItineraryDay, PackageDeparture } from "@/features/packages/types/package-details.types";
import type { TravelPackage } from "@/features/packages/types/package.types";
import type { SiteSettings } from "@/features/site-settings/types/site-settings.types";
import type { Testimonial } from "@/features/testimonials/types/testimonial.types";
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

interface TripInput {
  item: TravelPackage;
  description: string;
  itinerary: ItineraryDay[];
  departures: PackageDeparture[];
  /** The lowest price per person, as the page shows it. */
  from: number;
  reviews: Testimonial[];
}

/** A package's page. Google reads the price and the stars from the "Product" half; "TouristTrip" says what it is. */
export function tripJsonLd({ item, description, itinerary, departures, from, reviews }: TripInput) {
  const url = `${env.SITE_URL}${routes.package(item.slug)}`;
  const company = { "@type": "TravelAgency", name: siteConfig.name, url: env.SITE_URL };
  const highest = Math.max(item.price, ...departures.map(({ price }) => price));
  const ratings = reviews.flatMap(({ rating }) => rating ?? []);
  const inDollars = { priceCurrency: "USD", url };
  return {
    "@context": "https://schema.org",
    "@type": ["TouristTrip", "Product"],
    name: item.name,
    description,
    url,
    ...(item.image && { image: new URL(item.image, env.SITE_URL).href }),
    category: item.activity.name,
    provider: company,
    brand: company,
    additionalProperty: [{ "@type": "PropertyValue", name: "Duration", value: item.days, unitText: item.days === 1 ? "day" : "days" }],
    offers: from < highest ? { "@type": "AggregateOffer", ...inDollars, lowPrice: from, highPrice: highest } : { "@type": "Offer", ...inDollars, price: from },
    ...(itinerary.length > 0 && {
      itinerary: { "@type": "ItemList", numberOfItems: itinerary.length, itemListElement: itinerary.map(({ title }, index) => ({ "@type": "ListItem", position: index + 1, name: title })) },
    }),
    ...(departures.length > 0 && {
      subTrip: departures.map(({ startDate, endDate, price, spotsLeft }) => ({
        "@type": "TouristTrip",
        name: `${item.name}, ${startDate}`,
        departureTime: startDate,
        arrivalTime: endDate,
        offers: { "@type": "Offer", ...inDollars, price, availability: `https://schema.org/${spotsLeft > 0 ? "InStock" : "SoldOut"}` },
      })),
    }),
    ...(ratings.length > 0 && {
      aggregateRating: { "@type": "AggregateRating", ratingValue: (ratings.reduce((sum, rating) => sum + rating, 0) / ratings.length).toFixed(1), ratingCount: ratings.length },
    }),
  };
}

export const faqJsonLd = (faqs: Faq[]) => ({
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: faqs.map((faq) => ({
    "@type": "Question",
    name: faq.question,
    acceptedAnswer: { "@type": "Answer", text: faq.answer },
  })),
});
