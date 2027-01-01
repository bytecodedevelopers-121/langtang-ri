import type { Heading, Intro } from "./common.types";

/** The text and photos of each section of the managing director's page. The fields match managing-director-content.ts. */
export interface ManagingDirectorSections {
  hero: Intro & { image: string };
  profile: Heading & { text: string; image: string; imageAlt: string };
}
