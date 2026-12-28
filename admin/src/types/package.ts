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

export interface Package {
  id: string;
  slug: string;
  name: string;
  imageUrl: string | null;
  /** US dollars, per person. */
  price: number;
  durationDays: number;
  seasons: TravelSeason[];
  isFeatured: boolean;
  /** Null when it isn't on the map. */
  mapLocation: MapLocation | null;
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
  itineraryIntro: string;
  itinerary: PackageDay[];
  included: string[];
  excluded: string[];
  departuresIntro: string;
  mapImageUrl: string | null;
  information: { title: string; text: string; points: string[] }[];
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
}

/** What one package returns; the list leaves these three out. */
export interface PackageWithDetails extends Package {
  details: PackageDetails | null;
  route: PackageRoute | null;
  departures: (PackageDeparture & { id: string })[];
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
  isFeatured?: boolean;
  isActive?: boolean;
}
