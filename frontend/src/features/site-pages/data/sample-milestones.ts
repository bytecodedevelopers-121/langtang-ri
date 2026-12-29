import type { Milestone } from "../types/about.types";

/** The design's placeholder years, text and stock office photos. Never on the live site. */
export const sampleMilestones: Milestone[] = [1998, 2002, 2015, 2020, 2024, 2026].map((year, index) => ({
  year: String(year),
  image: `/images/about/timeline-${index + 1}.webp`,
  text: "We have years of extensive experience and can help you select a trek or tour that best fits your needs and your budget.",
}));
