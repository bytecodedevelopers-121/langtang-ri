const SITE = (import.meta.env.VITE_SITE_URL as string | undefined)?.replace(/\/+$/, "");

/** Undefined when VITE_SITE_URL isn't set, which hides the "View on website" links. */
const onSite = (path: string) => (SITE ? `${SITE}${path}` : undefined);

/** Matches frontend/src/features/pages/api/get-page.ts. */
const CONTENT_PAGES = ["terms-and-conditions", "privacy-policy", "travel-insurance"];

/** Pages of the public website. Matches frontend/src/config/routes.ts. */
export const WEBSITE = {
  /** A file that comes with the website, such as "/images/home/x.webp". */
  file: (path: string) => onSite(path),
  package: (slug: string) => onSite(`/packages/${slug}`),
  destination: (slug: string) => onSite(`/destinations/${slug}`),
  activity: (slug: string) => onSite(`/packages?activity=${slug}`),
  blogPost: (slug: string | null) => (slug ? onSite(`/blog/${slug}`) : undefined),
  /** The website only shows pages with these addresses. */
  page: (slug: string | null) => (slug && CONTENT_PAGES.includes(slug) ? onSite(`/${slug}`) : undefined),
  team: () => onSite("/team"),
  testimonials: () => onSite("/testimonials"),
  companyDocuments: (type: "DOCUMENT" | "AWARD") => onSite(type === "AWARD" ? "/awards" : "/company-documents"),
};

/** Where a button on the website can lead without typing an address. */
export const LINK_CHOICES = [
  { value: "/packages", label: "All packages" },
  { value: "/destinations", label: "Destinations" },
  { value: "/custom-trip", label: "Plan a custom trip" },
  { value: "/contact", label: "Contact" },
  { value: "/about", label: "About us" },
  { value: "/managing-director", label: "About the managing director" },
  { value: "/team", label: "Our team" },
  { value: "/testimonials", label: "Testimonials" },
  { value: "/blog", label: "Blog" },
  { value: "/upload-images", label: "Share trek photos" },
  { value: "/travel-insurance", label: "Travel insurance" },
];
