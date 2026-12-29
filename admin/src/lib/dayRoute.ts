import type { PackageRoute, PackageStop } from "@/types/package";

export interface DayRoute {
  /** Null on the day the route starts. */
  from: PackageStop | null;
  to: PackageStop;
  /** Metres up, or down when negative, between the two. */
  climb: number | null;
}

/** Where a day of the itinerary goes, from the stops on the route map. Null when no stop has this day. */
export function routeOfDay(route: PackageRoute | null, day: number): DayRoute | null {
  const stops = route?.stops ?? [];
  const to = stops.findLast((stop) => stop.day === day);
  if (!to) return null;
  const from = stops.findLast((stop) => stop.day < day) ?? null;
  return { from, to, climb: from && to.altitude - from.altitude };
}
