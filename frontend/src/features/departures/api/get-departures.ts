import "server-only";
import { endOfTrip } from "@/features/packages/lib/to-package-details";
import { apiGetOr } from "@/lib/api/api-client";
import { sampleContent } from "@/lib/sample-content";
import { buildSampleDepartures } from "../data/sample-departures";
import type { Departure } from "../types/departure.types";

interface ApiDeparture {
  id: string;
  startDate: string;
  price: number;
  spotsLeft: number;
  package: { slug: string; name: string; durationDays: number };
}

/** Upcoming departures of every package, soonest first. */
export async function getDepartures(): Promise<Departure[]> {
  const departures = await apiGetOr<ApiDeparture[]>("/packages/departures", { tags: ["packages"] }, []);
  if (departures.length === 0) return sampleContent(buildSampleDepartures(new Date()));
  return departures.map(({ id, startDate, price, spotsLeft, package: trip }) => ({
    id,
    tripSlug: trip.slug,
    tripName: trip.name,
    days: trip.durationDays,
    startDate,
    endDate: endOfTrip(startDate, trip.durationDays),
    price,
    spotsLeft,
  }));
}
