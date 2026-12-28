import type { Destination } from "../types/destination.types";

/** Shown if the API can't be reached. The same three are added to the admin by the database seed. */
export const defaultDestinations: Destination[] = [
  { slug: "nepal", name: "Nepal", image: "/images/home/destination-nepal.webp", tagline: "Treks, tours and expeditions" },
  { slug: "tibet", name: "Tibet", image: "/images/home/destination-tibet.webp", tagline: "High plateau journeys" },
  { slug: "bhutan", name: "Bhutan", image: "/images/home/destination-bhutan.webp", tagline: "Monasteries and valleys" },
];

/** Photos that come with the site, used until one is uploaded in the admin. */
export const builtInPhotos = new Map(defaultDestinations.map(({ slug, image }) => [slug, image]));
