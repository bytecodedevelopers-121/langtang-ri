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

export interface PackageDeparture {
  /** YYYY-MM-DD */
  startDate: string;
  endDate: string;
  price: number;
  spotsLeft: number;
}

export interface InformationTopic {
  title: string;
  text: string;
  points: string[];
}

/** Everything on a package's own page that isn't on its card. Empty parts are left out of the page. */
export interface PackageDetails {
  maxAltitude: number | null;
  grade: string;
  startsAndEnds: string;
  groupSize: string;
  headline: string;
  overview: string;
  highlights: string[];
  route: RouteMap | null;
  itineraryIntro: string;
  itinerary: ItineraryDay[];
  included: string[];
  excluded: string[];
  departuresIntro: string;
  departures: PackageDeparture[];
  mapImage: string | null;
  information: InformationTopic[];
}
