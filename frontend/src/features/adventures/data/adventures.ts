import type { Adventure } from "../types/adventure.types";

/** Shown if the API can't be reached. The same five are added to the admin by the database seed. */
export const defaultAdventures: Adventure[] = [
  { slug: "trekking", name: "Trekking", image: "/images/home/adventure-trekking.webp" },
  { slug: "hiking", name: "Hiking", image: "/images/home/adventure-hiking.webp" },
  { slug: "cycling", name: "Cycling", image: "/images/home/adventure-cycling.webp" },
  { slug: "jungle-safari", name: "Jungle Safari", image: "/images/home/adventure-safari.webp" },
  { slug: "helicopter-tour", name: "Helicopter Tour", image: "/images/home/adventure-helicopter.webp" },
];

/** Photos that come with the site, used until one is uploaded in the admin. */
export const builtInPhotos = new Map(defaultAdventures.map(({ slug, image }) => [slug, image]));
