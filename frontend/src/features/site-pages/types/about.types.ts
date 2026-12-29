import type { Heading, Intro } from "./common.types";

interface Point {
  icon: string;
  title: string;
  text: string;
}

export interface Milestone {
  year: string;
  text: string;
  image: string;
}

/** The text and photos of each section of the About page. The fields match about-content.ts. */
export interface AboutSections {
  hero: Intro & { image: string };
  story: Heading & { text: string; image: string; imageAlt: string; image2: string; image2Alt: string; image3: string; image3Alt: string };
  principles: { items: Point[] };
  timeline: Intro & { items: Milestone[] };
  moments: Intro & { image: string; items: Point[] };
}
