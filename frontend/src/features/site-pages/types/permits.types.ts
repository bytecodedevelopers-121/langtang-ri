import type { Heading, Intro } from "./common.types";

export interface ProtectedArea {
  name: string;
  location: string;
  description: string;
  /** Whether trekkers must take a guide: "required" or "optional". */
  guide: string;
  /** One per line, as "name: fee". */
  permits: string;
  bestSeasons: string;
  heritageSites: string;
}

/** Height in metres, and climbing fees in US dollars. */
export interface TrekkingPeak {
  name: string;
  height: string;
  range: string;
  spring: string;
  autumn: string;
  winter: string;
  summer: string;
}

export interface RestrictedArea {
  name: string;
  tagline: string;
  image: string;
  fee: string;
  feeNote: string;
}

export interface HeritageHighlight {
  name: string;
  text: string;
  image: string;
}

/** Entry fees in Nepali rupees. */
export interface SiteFee {
  name: string;
  foreign: string;
  saarc: string;
  chinese: string;
}

export interface LabelledNote {
  label: string;
  text: string;
}

/** The text, fees and photos of each section of Permits & Costs. The fields match permits-content.ts. */
export interface PermitsSections {
  hero: Intro & { image: string };
  parks: Intro & { items: ProtectedArea[] };
  peaks: Intro & { items: TrekkingPeak[]; processHeading: string; process: LabelledNote[] };
  restricted: Intro & { items: RestrictedArea[] };
  heritage: Intro & { items: HeritageHighlight[]; fees: SiteFee[] };
  tips: Heading & { items: LabelledNote[]; text: string };
}
