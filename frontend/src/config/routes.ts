/**
 * Every internal address used on the site. These have pages so far: `home`, `about`, `companyDocuments`, `awards`,
 * `managingDirector`, `team`, `testimonials`, `destinations`, `destination`, `regions`, `region`, `packages` (with `experience` and
 * `experiences`), `package`, `blog`, `blogPost`, `terms`, `privacy`, `travelInsurance`, `permits`, `exclusiveVehicles`, `contact`, `customTrip` and `uploadImages`. `permits` and `exclusiveVehicles` are left out of the live site until their content is confirmed, and `book` leads to `contact` until staff open booking. The rest show the "not ready yet" page until each one is built.
 */
export const routes = {
  home: "/",
  about: "/about",
  companyDocuments: "/company-documents",
  awards: "/awards",
  managingDirector: "/managing-director",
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
  /** What was already chosen fills in the form: the start date of a group `departure`, or a private trip and its `date`. Dates are YYYY-MM-DD. */
  book: (slug: string, { departure, isPrivate, date, travelers }: { departure?: string; isPrivate?: boolean; date?: string; travelers?: number } = {}) => {
    const query = new URLSearchParams({
      ...(departure && { departure }),
      ...(isPrivate && { trip: "private", ...(date && { date }) }),
      ...(travelers && { travelers: String(travelers) }),
    }).toString();
    return `/book/${slug}${query && `?${query}`}`;
  },
  blog: "/blog",
  blogPost: (slug: string) => `/blog/${slug}`,
  contact: "/contact",
  customTrip: "/custom-trip",
  uploadImages: "/upload-images",
  privacy: "/privacy-policy",
  terms: "/terms-and-conditions",
  travelInsurance: "/travel-insurance",
  permits: "/permits-and-costs",
  exclusiveVehicles: "/exclusive-vehicles",
} as const;
