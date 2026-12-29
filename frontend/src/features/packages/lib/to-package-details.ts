import type { GroupPrice, PackageDetails, RouteMap, RouteStop, StayPhoto, TripMap } from "../types/package-details.types";
import { smoothPath } from "./smooth-path";

/** Mirrors backend/src/modules/package/dto/package-details.dto.ts. */
interface ApiDetails {
  headline: string;
  overview: string;
  highlights: string[];
  maxAltitude: number | null;
  grade: string;
  startsAndEnds: string;
  groupSize: string;
  itineraryIntro: string;
  itinerary: { title: string; description: string; accommodation: string; meals: string; maxAltitude: number | null }[];
  included: string[];
  excluded: string[];
  departuresIntro: string;
  information: { title: string; text: string; points: string[] }[];
}

interface ApiRoute {
  returnsToStart: boolean;
  stops: (Omit<RouteStop, "isHighest" | "stay"> & { stay: Omit<RouteStop["stay"], "photos"> & { photos: { url: string; caption: string }[] } })[];
}

export interface ApiPackageDetails {
  details: ApiDetails | null;
  route: ApiRoute | null;
  departures: { startDate: string; price: number; hasOwnPrice: boolean; spotsLeft: number }[];
  /** Missing in answers cached before these were added. */
  groupPrices?: GroupPrice[];
  tripMaps?: TripMap[];
}

const MAP = { width: 872, height: 468 };

/** The last day of a trip, as YYYY-MM-DD. */
export const endOfTrip = (startDate: string, days: number): string =>
  new Date(Date.parse(startDate) + (days - 1) * 86_400_000).toISOString().slice(0, 10);

function toRoute({ returnsToStart, stops }: ApiRoute): RouteMap | null {
  if (stops.length === 0) return null;
  const highest = Math.max(...stops.map(({ altitude }) => altitude));
  const highestAt = stops.findIndex(({ altitude }) => altitude === highest);
  const placed = stops.map((stop, index) => ({
    ...stop,
    x: (stop.x / 100) * MAP.width,
    y: (stop.y / 100) * MAP.height,
    isHighest: index === highestAt,
    stay: { ...stop.stay, photos: stop.stay.photos.map(({ url, caption }): StayPhoto => ({ src: url, caption })) },
  }));
  const line = smoothPath(placed, returnsToStart);
  return { viewBox: { x: 0, y: 0, ...MAP }, lines: line ? [line] : [], stops: placed, startAt: 0 };
}

export function toPackageDetails({ details, route, departures, groupPrices = [], tripMaps = [] }: ApiPackageDetails, days: number): PackageDetails {
  return {
    maxAltitude: details?.maxAltitude ?? null,
    grade: details?.grade ?? "",
    startsAndEnds: details?.startsAndEnds ?? "",
    groupSize: details?.groupSize ?? "",
    headline: details?.headline ?? "",
    overview: details?.overview ?? "",
    highlights: details?.highlights ?? [],
    route: route && toRoute(route),
    itineraryIntro: details?.itineraryIntro ?? "",
    itinerary: (details?.itinerary ?? []).map(({ title, description, accommodation, meals, maxAltitude }) => ({
      title,
      description,
      facts: [
        accommodation && `Accommodation: ${accommodation}`,
        meals && `Meals: ${meals}`,
        maxAltitude !== null && `Max. Altitude: ${maxAltitude.toLocaleString("en-US")}m`,
      ].filter((fact) => typeof fact === "string" && fact !== "") as string[],
    })),
    included: details?.included ?? [],
    excluded: details?.excluded ?? [],
    departuresIntro: details?.departuresIntro ?? "",
    departures: departures.map(({ startDate, price, hasOwnPrice, spotsLeft }) => ({ startDate, endDate: endOfTrip(startDate, days), price, hasOwnPrice, spotsLeft })),
    groupPrices,
    tripMaps,
    information: details?.information ?? [],
  };
}
