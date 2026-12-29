import type { Testimonial, VideoTestimonial } from "../types/testimonial.types";

const people = [
  ["Angelina Rose", 1, "Sample review. Our guide knew every tea house on the trail and set a pace that let the whole group enjoy the climb."],
  ["Andrew Simon", 2, "Sample review. From the airport pickup to the last night in Kathmandu, everything ran the way we were told it would."],
  ["Maria Doe", 3, "Sample review. We changed our route halfway because of the weather, and the team sorted it out in one evening."],
  ["Traveller Four", 1, "Sample review. Small group, good food and views I will never forget. We are already planning the next one."],
  ["Traveller Five", 2, "Sample review. Clear advice on fitness and packing before the trip made my first trek far less daunting."],
] as const;

export const sampleTestimonials: Testimonial[] = people.map(([name, photo, quote]) => ({
  id: name,
  name,
  quote,
  role: "Traveller",
  photoUrl: `/images/home/traveller-${photo}.webp`,
  rating: 5,
}));

/** The slider shows a large photo, or none, so each sample shows one of the two. */
export const samplePackageReviews: Testimonial[] = sampleTestimonials.slice(0, 3).map((review, index) => ({
  ...review,
  photoUrl: ["/images/about/trekker-valley.webp", "/images/about/trekker-hillside.webp"][index] ?? null,
}));

/** Every sample plays YouTube's own public demo video. */
export const sampleVideos: VideoTestimonial[] = ["trek-suspension-bridge", "trek-forest-trail", "trek-ridge-walk", "adventure-hiking"].map((image, index) => ({
  id: `sample-video-${index + 1}`,
  name: `Sample Traveller ${index + 1}`,
  role: "Sample video",
  youtubeId: "M7lc1UVf-VE",
  isPortrait: false,
  posterUrl: `/images/home/${image}.webp`,
}));
