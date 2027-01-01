export const SEASON_LABELS = {
  JAN_MAR: "Jan-Mar",
  APR_MAY: "Apr-May",
  JUN_AUG: "Jun-Aug",
  SEP_DEC: "Sep-Dec",
} as const;

export type TravelSeason = keyof typeof SEASON_LABELS;

/** The pin on the home page's map of Nepal. */
export interface MapLocation {
  /** Slug of a region in lib/nepalMap/map-regions.ts. */
  region: string;
  latitude: number;
  longitude: number;
}

/** The place whose live weather belongs to the trip. */
export interface PackageWeather {
  place: string;
  latitude: number;
  longitude: number;
  /** Metres. */
  elevation: number;
  /** Puts it first in the home page's weather section. */
  showOnHome: boolean;
}

/** For search engines. Null means the website uses the package's own name and overview. */
export interface PackageSeo {
  /** The last part of the page's address. */
  slug: string;
  metaTitle: string | null;
  metaDescription: string | null;
  /** What the photo shows. */
  imageAlt: string | null;
}

export interface Package extends PackageSeo {
  id: string;
  name: string;
  imageUrl: string | null;
  /** US dollars, per person. */
  price: number;
  durationDays: number;
  seasons: TravelSeason[];
  isFeatured: boolean;
  /** Null when it isn't on the map. */
  mapLocation: MapLocation | null;
  /** Missing when the API is older than this screen. */
  weather?: PackageWeather | null;
  sortOrder: number;
  isActive: boolean;
  destinationId: string;
  destination: { slug: string; name: string };
  activityId: string;
  activity: { slug: string; name: string };
  createdAt: string;
  updatedAt: string;
}

export interface PackageDay {
  title: string;
  description: string;
  accommodation: string;
  meals: string;
  maxAltitude: number | null;
  /** For the table of days on the website. Missing on days saved before there was one. */
  route?: string;
  distance?: string;
  duration?: string;
  sleepAltitude?: number | null;
}

/** Empty text and lists are left out of the website. */
export interface PackageDetails {
  headline: string;
  overview: string;
  highlights: string[];
  maxAltitude: number | null;
  grade: string;
  startsAndEnds: string;
  groupSize: string;
  /** Missing on packages saved before there were any. */
  facts?: { accommodation: string; meals: string; transport: string; guide: string; permits: string; language: string };
  /** Facts with a name of their own. Missing on packages saved before there were any. */
  moreFacts?: { label: string; value: string }[];
  itineraryIntro: string;
  itinerary: PackageDay[];
  included: string[];
  excluded: string[];
  departuresIntro: string;
  information: { title: string; text: string; points: string[] }[];
  /** HTML from the full editor. Missing on packages saved before there were any. */
  knowBefore?: { title: string; text: string }[];
  /** Missing on packages saved before there was one. */
  packing?: { intro: string; categories: { title: string; items: string[] }[] };
  /** Missing on packages saved before there were any. */
  addOns?: { intro: string; packageIds: string[]; /** By package id. Missing on packages saved before there were any. */ descriptions?: Record<string, string> };
  /** In groups. Missing on packages saved before there were any. */
  faqs?: { title: string; items: { question: string; answer: string }[] }[];
}

export type StopLabel = "above" | "below" | "right";

export interface PackageStop {
  name: string;
  altitude: number;
  day: number;
  /** Position on the map, in percent from the top left. */
  x: number;
  y: number;
  label: StopLabel;
  stay: {
    name: string;
    walk: string;
    description: string;
    amenities: string[];
    highlights: string[];
    photos: { url: string; caption: string }[];
  };
}

export interface PackageRoute {
  returnsToStart: boolean;
  stops: PackageStop[];
}

export interface PackageDeparture {
  /** YYYY-MM-DD */
  startDate: string;
  /** Null means the package's own price. */
  price: number | null;
  spotsLeft: number;
  /** What `spotsLeft` was before it was changed here, so that places booked meanwhile stay taken. Only for a saved departure. */
  savedSpotsLeft?: number;
}

/** With the travellers on its bookings: those with a place, and how many of those still wait for an answer. */
export interface SavedDeparture extends PackageDeparture {
  id: string;
  booked: number;
  waiting: number;
}

/** What each person pays in a group of this size. */
export interface GroupPrice {
  minPeople: number;
  maxPeople: number;
  price: number;
  /** Used instead of `price` while there is one. */
  offerPrice: number | null;
}

/** A paid add-on, which a traveller can tick while booking. */
export interface PackageExtra {
  id: string;
  name: string;
  description: string;
  /** US dollars, for each person or room, or once. */
  price: number;
  chargeBy: "PERSON" | "ROOM" | "FLAT";
  /** Only used when charging by room. */
  peoplePerRoom: number;
  /** The most that one booking pays for. */
  maxQuantity: number | null;
}

export interface TripMap {
  title: string;
  imageUrl: string;
  description: string;
}

/** What one package returns; the list leaves these out. */
export interface PackageWithDetails extends Package {
  details: PackageDetails | null;
  route: PackageRoute | null;
  departures: SavedDeparture[];
  /** Smallest group first. Empty when everyone pays the package's price. */
  groupPrices: GroupPrice[];
  /** Paid add-ons. Missing when the API is older than this screen. */
  extras?: PackageExtra[];
  tripMaps: TripMap[];
}

export interface PackageFormValues {
  name: string;
  imageUrl: string | null;
  price: number;
  durationDays: number;
  destinationId: string;
  activityId: string;
  seasons: TravelSeason[];
  mapLocation: MapLocation | null;
  /** Only when adding one. Later it is part of the details. */
  overview?: string;
  isFeatured?: boolean;
  isActive?: boolean;
}
