import type { MetadataRoute } from "next";
import { routes } from "@/config/routes";
import { getBlogs } from "@/features/blogs/api/get-blogs";
import { getDestinations } from "@/features/destinations/api/get-destinations";
import { getPackages } from "@/features/packages/api/get-packages";
import { env } from "@/lib/env";

/** Add each public page here as it is built. */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [destinations, packages, posts] = await Promise.all([getDestinations(), getPackages(), getBlogs()]);
  return [
    { url: env.SITE_URL, changeFrequency: "weekly", priority: 1 },
    { url: `${env.SITE_URL}${routes.about}`, changeFrequency: "monthly", priority: 0.7 },
    { url: `${env.SITE_URL}${routes.destinations}`, changeFrequency: "weekly", priority: 0.9 },
    ...destinations.map(({ slug }) => ({ url: `${env.SITE_URL}${routes.destination(slug)}`, changeFrequency: "weekly" as const, priority: 0.8 })),
    { url: `${env.SITE_URL}${routes.packages}`, changeFrequency: "weekly", priority: 0.9 },
    ...packages.map(({ slug }) => ({ url: `${env.SITE_URL}${routes.package(slug)}`, changeFrequency: "weekly" as const, priority: 0.8 })),
    { url: `${env.SITE_URL}${routes.blog}`, changeFrequency: "weekly", priority: 0.7 },
    ...posts.map(({ slug, date }) => ({ url: `${env.SITE_URL}${routes.blogPost(slug)}`, lastModified: date, changeFrequency: "monthly" as const, priority: 0.6 })),
    { url: `${env.SITE_URL}${routes.team}`, changeFrequency: "monthly", priority: 0.6 },
    { url: `${env.SITE_URL}${routes.testimonials}`, changeFrequency: "weekly", priority: 0.6 },
    { url: `${env.SITE_URL}${routes.companyDocuments}`, changeFrequency: "monthly", priority: 0.5 },
    { url: `${env.SITE_URL}${routes.awards}`, changeFrequency: "monthly", priority: 0.5 },
  ];
}
