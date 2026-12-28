import type { ApiTestimonial, VideoTestimonial } from "../types/testimonial.types";

/** The API stores links as youtube.com/watch?v=ID or youtube.com/shorts/ID. */
export function toVideo({ id, name, role, videoUrl }: ApiTestimonial): VideoTestimonial | null {
  const match = videoUrl?.match(/^https:\/\/www\.youtube\.com\/(watch\?v=|shorts\/)([\w-]{11})$/);
  if (!match) return null;
  const youtubeId = match[2]!;
  return { id, name, role, youtubeId, isPortrait: match[1] === "shorts/", posterUrl: `https://i.ytimg.com/vi/${youtubeId}/hqdefault.jpg` };
}
