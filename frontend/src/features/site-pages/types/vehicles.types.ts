import type { Intro } from "./common.types";

export interface Vehicle {
  title: string;
  description: string;
  /** Shown large, with the others below it. */
  image: string;
  image2: string;
  image3: string;
  image4: string;
  featuresHeading: string;
  /** One per line, as "name: text". */
  features: string;
  closing: string;
}

/** The text and photos of each section of Exclusive Vehicles. The fields match vehicles-content.ts. */
export interface VehiclesSections {
  hero: Intro & { image: string };
  fleet: { items: Vehicle[] };
}
