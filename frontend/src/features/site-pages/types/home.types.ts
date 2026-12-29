import type { Faq } from "@/features/faqs/types/faq.types";
import type { Heading, Intro } from "./common.types";

export interface Association {
  name: string;
  image: string;
  /** Empty for none. */
  link: string;
  /** "yes" when the footer shows it too. */
  footer: string;
}

/** The text and photos of each home page section. The fields match home-content.ts. */
export interface HomeSections {
  hero: Heading & { image: string };
  adventures: Intro;
  destinations: Intro;
  weather: Heading;
  seasons: Intro & { image: string };
  benefits: { items: { icon: string; title: string; subtitle: string; text: string }[] };
  departures: Heading;
  about: Heading & {
    text: string;
    image: string;
    imageAlt: string;
    badgeNumber: string;
    badgeLabel: string;
    items: { icon: string; title: string; text: string }[];
    buttonLabel: string;
    buttonLink: string;
  };
  albums: Intro;
  testimonials: Intro;
  associations: Heading & { items: Association[] };
  blogs: Intro & { buttonLabel: string };
  faq: Intro & { items: Faq[] };
  cta: Heading & { image: string; buttonLabel: string; buttonLink: string; secondButtonLabel: string; secondButtonLink: string };
}
