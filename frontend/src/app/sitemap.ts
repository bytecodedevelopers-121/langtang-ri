import type { MetadataRoute } from "next";
import { routes } from "@/config/routes";
import { getBlogs } from "@/features/blogs/api/get-blogs";
import { getDestinations } from "@/features/destinations/api/get-destinations";
import { getPackages } from "@/features/packages/api/get-packages";
import { getRegionsWithPackages } from "@/features/regions/api/get-regions";
import { getApprovedPage } from "@/features/site-pages/api/get-page-content";
import { getContentPage } from "@/features/pages/api/get-page";
import { env } from "@/lib/env";

/** Add each public page here as it is built. */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [destinations, regions, packages, posts, terms, privacy, insurance, permits, vehicles] = await Promise.all([
    getDestinations(), getRegionsWithPackages(), getPackages(), getBlogs(),
    getContentPage("terms-and-conditions"), getContentPage("privacy-policy"), getContentPage("travel-insurance"),
    getApprovedPage("permits-and-costs"), getApprovedPage("exclusive-vehicles"),
  ]);
  return [
    { url: env.SITE_URL, changeFrequency: "weekly", priority: 1 },
    { url: `${env.SITE_URL}${routes.about}`, changeFrequency: "monthly", priority: 0.7 },
    { url: `${env.SITE_URL}${routes.destinations}`, changeFrequency: "weekly", priority: 0.9 },
    ...destinations.map(({ slug }) => ({ url: `${env.SITE_URL}${routes.destination(slug)}`, changeFrequency: "weekly" as const, priority: 0.8 })),
    { url: `${env.SITE_URL}${routes.regions}`, changeFrequency: "weekly", priority: 0.8 },
    ...regions.map(({ slug }) => ({ url: `${env.SITE_URL}${routes.region(slug)}`, changeFrequency: "weekly" as const, priority: 0.8 })),
    { url: `${env.SITE_URL}${routes.packages}`, changeFrequency: "weekly", priority: 0.9 },
    ...packages.map(({ slug }) => ({ url: `${env.SITE_URL}${routes.package(slug)}`, changeFrequency: "weekly" as const, priority: 0.8 })),
    { url: `${env.SITE_URL}${routes.blog}`, changeFrequency: "weekly", priority: 0.7 },
    ...posts.map(({ slug, date }) => ({ url: `${env.SITE_URL}${routes.blogPost(slug)}`, lastModified: date, changeFrequency: "monthly" as const, priority: 0.6 })),
    { url: `${env.SITE_URL}${routes.contact}`, changeFrequency: "yearly", priority: 0.7 },
    { url: `${env.SITE_URL}${routes.customTrip}`, changeFrequency: "yearly", priority: 0.7 },
    { url: `${env.SITE_URL}${routes.uploadImages}`, changeFrequency: "yearly", priority: 0.4 },
    { url: `${env.SITE_URL}${routes.managingDirector}`, changeFrequency: "yearly", priority: 0.5 },
    { url: `${env.SITE_URL}${routes.team}`, changeFrequency: "monthly", priority: 0.6 },
    { url: `${env.SITE_URL}${routes.testimonials}`, changeFrequency: "weekly", priority: 0.6 },
    { url: `${env.SITE_URL}${routes.companyDocuments}`, changeFrequency: "monthly", priority: 0.5 },
    { url: `${env.SITE_URL}${routes.awards}`, changeFrequency: "monthly", priority: 0.5 },
    ...(permits ? [{ url: `${env.SITE_URL}${routes.permits}`, changeFrequency: "monthly" as const, priority: 0.6 }] : []),
    ...(vehicles ? [{ url: `${env.SITE_URL}${routes.exclusiveVehicles}`, changeFrequency: "yearly" as const, priority: 0.5 }] : []),
    ...(insurance ? [{ url: `${env.SITE_URL}${routes.travelInsurance}`, changeFrequency: "yearly" as const, priority: 0.5 }] : []),
    ...(privacy ? [{ url: `${env.SITE_URL}${routes.privacy}`, changeFrequency: "yearly" as const, priority: 0.3 }] : []),
    ...(terms ? [{ url: `${env.SITE_URL}${routes.terms}`, changeFrequency: "yearly" as const, priority: 0.3 }] : []),
  ];
}
