const SITE = (import.meta.env.VITE_SITE_URL as string | undefined)?.replace(/\/+$/, "");

/** Undefined when VITE_SITE_URL isn't set, which hides the "View on website" links. */
const onSite = (path: string) => (SITE ? `${SITE}${path}` : undefined);

/** Pages of the public website. Matches frontend/src/config/routes.ts. */
export const WEBSITE = {
  package: (slug: string) => onSite(`/packages/${slug}`),
  destination: (slug: string) => onSite(`/destinations/${slug}`),
  activity: (slug: string) => onSite(`/packages?activity=${slug}`),
  blogPost: (slug: string | null) => (slug ? onSite(`/blog/${slug}`) : undefined),
  team: () => onSite("/team"),
  testimonials: () => onSite("/testimonials"),
  companyDocuments: (type: "DOCUMENT" | "AWARD") => onSite(type === "AWARD" ? "/awards" : "/company-documents"),
};
