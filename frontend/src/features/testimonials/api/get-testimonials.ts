import "server-only";
import { apiGetOr } from "@/lib/api/api-client";
import { sampleContent } from "@/lib/sample-content";
import type { Paginated } from "@/types/api.types";
import { sampleTestimonials, sampleVideos } from "../data/sample-testimonials";
import { toVideo } from "../lib/to-video";
import type { ApiTestimonial, Testimonial, VideoTestimonial } from "../types/testimonial.types";

async function getPublished(kind: "written" | "video", limit: number): Promise<ApiTestimonial[]> {
  const path = `/testimonials?kind=${kind}&perPage=${limit}`;
  return (await apiGetOr<Paginated<ApiTestimonial> | null>(path, { tags: ["testimonials"] }, null))?.items ?? [];
}

/** Written reviews, in the admin's order. Shows samples until the first one is added. */
export async function getTestimonials(limit = 100): Promise<Testimonial[]> {
  const items = (await getPublished("written", limit)).flatMap(({ quote, ...item }) => (quote ? [{ ...item, quote }] : []));
  return items.length > 0 ? items : sampleContent(sampleTestimonials);
}

export async function getVideoTestimonials(): Promise<VideoTestimonial[]> {
  const items = (await getPublished("video", 100)).flatMap((item) => toVideo(item) ?? []);
  return items.length > 0 ? items : sampleContent(sampleVideos);
}
