import type { Faq } from "@/features/faqs/types/faq.types";

export interface StayPhoto {
  src: string;
  caption: string;
}

/** Where travellers sleep at a stop on the route. */
export interface Stay {
  /** Empty when only the stop itself is known. */
  name: string;
  photos: StayPhoto[];
  /** e.g. "5–6 hrs • +610m" */
  walk: string;
  amenities: string[];
  description: string;
  highlights: string[];
}

export interface RouteStop {
  name: string;
  /** Metres. */
  altitude: number;
  day: number;
  /** Position on the map, in the units of `RouteMap.viewBox`. */
  x: number;
  y: number;
  label: "above" | "below" | "right";
  isHighest?: boolean;
  stay: Stay;
}

export interface RouteMap {
  viewBox: { x: number; y: number; width: number; height: number };
  /** SVG paths for the walked route. */
  lines: string[];
  stops: RouteStop[];
  /** Index of the stop shown first. */
  startAt: number;
}

export interface ItineraryDay {
  title: string;
  description: string;
  facts: string[];
}

/** A row of the table of days. */
export interface GlanceDay {
  day: number;
  route: string;
  distance: string;
  duration: string;
  /** Metres. */
  maxAltitude: number | null;
  sleepAltitude: number | null;
}

/** The quick facts that not every trip has. Empty ones are left out. */
export interface TripFacts {
  accommodation: string;
  meals: string;
  transport: string;
  guide: string;
  permits: string;
  language: string;
}

export interface PackageDeparture {
  /** YYYY-MM-DD */
  startDate: string;
  endDate: string;
  price: number;
  /** False when `price` is just the package's. An own price is used instead of the group prices. */
  hasOwnPrice: boolean;
  spotsLeft: number;
}

/** What each person pays in a group of this size. */
export interface GroupPrice {
  minPeople: number;
  maxPeople: number;
  price: number;
  /** Used instead of `price` while there is one. */
  offerPrice: number | null;
}

export interface TripMap {
  title: string;
  imageUrl: string;
  description: string;
}

export interface InformationTopic {
  title: string;
  text: string;
  points: string[];
}

/** A longer text that opens on its own. The text is HTML, with headings and tables. */
export interface KnowBeforeTopic {
  title: string;
  text: string;
}

/** What to bring. The intro and the items are HTML. */
export interface PackingList {
  intro: string;
  categories: { title: string; items: string[] }[];
}

/** Questions about one subject. The answers are HTML. */
export interface FaqGroup {
  title: string;
  items: Faq[];
}

/** Everything on a package's own page that isn't on its card. Empty parts are left out of the page. The overview, intros, descriptions and topic texts are HTML. */
/** A paid add-on, which can be ticked while booking. */
export interface PackageExtra {
  id: string;
  name: string;
  description: string;
  /** US dollars, for each person or room, or once. */
  price: number;
  chargeBy: "PERSON" | "ROOM" | "FLAT";
  /** Only used when charging by room. */
  peoplePerRoom: number;
  /** The most that one booking pays for. Null: no limit. */
  maxQuantity: number | null;
}

export interface PackageDetails {
  maxAltitude: number | null;
  grade: string;
  startsAndEnds: string;
  groupSize: string;
  facts: TripFacts;
  /** Facts that staff named themselves. */
  moreFacts: { label: string; value: string }[];
  headline: string;
  overview: string;
  highlights: string[];
  route: RouteMap | null;
  itineraryIntro: string;
  itinerary: ItineraryDay[];
  /** Empty until a day has a distance or a time. */
  glance: GlanceDay[];
  included: string[];
  excluded: string[];
  departuresIntro: string;
  departures: PackageDeparture[];
  /** Smallest group first. Empty when everyone pays the package's price. */
  groupPrices: GroupPrice[];
  extras: PackageExtra[];
  tripMaps: TripMap[];
  information: InformationTopic[];
  knowBefore: KnowBeforeTopic[];
  packing: PackingList;
  faqs: FaqGroup[];
  /** Trips to combine this one with. The intro is HTML. Descriptions are by package id, for those that have one. */
  addOns: { intro: string; packageIds: string[]; descriptions: Record<string, string> };
}
