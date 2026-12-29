import "server-only";
import { apiGetOr } from "@/lib/api/api-client";
import { sampleContent } from "@/lib/sample-content";
import type { Paginated } from "@/types/api.types";
import { samplePackageReviews, sampleTestimonials, sampleVideos } from "../data/sample-testimonials";
import { toVideo } from "../lib/to-video";
import type { ApiTestimonial, Testimonial, VideoTestimonial } from "../types/testimonial.types";

async function getPublished(kind: "written" | "video", limit: number, packageSlug?: string): Promise<ApiTestimonial[]> {
  const path = `/testimonials?kind=${kind}&perPage=${limit}${packageSlug ? `&package=${encodeURIComponent(packageSlug)}` : ""}`;
  return (await apiGetOr<Paginated<ApiTestimonial> | null>(path, { tags: ["testimonials"] }, null))?.items ?? [];
}

const toReviews = (items: ApiTestimonial[]): Testimonial[] => items.flatMap(({ quote, ...item }) => (quote ? [{ ...item, quote }] : []));

/** Written reviews, in the admin's order. Shows samples until the first one is added. */
export async function getTestimonials(limit = 100): Promise<Testimonial[]> {
  const items = toReviews(await getPublished("written", limit));
  return items.length > 0 ? items : sampleContent(sampleTestimonials);
}

/** Written reviews about one package. Samples show only until the site has its first review, of any trip. */
export async function getPackageReviews(slug: string): Promise<Testimonial[]> {
  const items = toReviews(await getPublished("written", 100, slug));
  if (items.length > 0 || (await getPublished("written", 1)).length > 0) return items;
  return sampleContent(samplePackageReviews);
}

export async function getVideoTestimonials(): Promise<VideoTestimonial[]> {
  const items = (await getPublished("video", 100)).flatMap((item) => toVideo(item) ?? []);
  return items.length > 0 ? items : sampleContent(sampleVideos);
}
