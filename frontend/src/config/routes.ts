/**
 * Every internal address used on the site. These have pages so far: `home`, `about`, `companyDocuments`, `awards`,
 * `team`, `testimonials`, `destinations`, `destination`, `packages` (with `experience` and
 * `experiences`), `package`, `blog` and `blogPost`. `book` is left out of the live site until its prices are real. The rest show the "not ready yet" page until each one is built.
 */
export const routes = {
  home: "/",
  about: "/about",
  companyDocuments: "/company-documents",
  awards: "/awards",
  team: "/team",
  testimonials: "/testimonials",
  destinations: "/destinations",
  destination: (slug: string) => `/destinations/${slug}`,
  region: (slug: string) => `/regions/${slug}`,
  regions: "/regions",
  /** The package list, narrowed to one activity. */
  experience: (slug: string) => `/packages?activity=${slug}`,
  experiences: "/packages",
  packages: "/packages",
  package: (slug: string) => `/packages/${slug}`,
  /** `date` (YYYY-MM-DD) fills in the start date. */
  book: (slug: string, date?: string) => `/book/${slug}${date ? `?date=${date}` : ""}`,
  blog: "/blog",
  blogPost: (slug: string) => `/blog/${slug}`,
  contact: "/contact",
  customTrip: "/custom-trip",
  uploadImages: "/upload-images",
  search: "/search",
  privacy: "/privacy-policy",
  terms: "/terms-and-conditions",
} as const;
