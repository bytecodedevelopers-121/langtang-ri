import { describe, expect, it } from "vitest";
import type { PackageStop } from "@/types/package";
import { routeOfDay } from "./dayRoute";

const stop = (name: string, day: number, altitude: number): PackageStop => ({
  name, day, altitude, x: 0, y: 0, label: "above", stay: { name: "", walk: "", description: "", amenities: [], highlights: [], photos: [] },
});

describe("routeOfDay", () => {
  const route = { returnsToStart: false, stops: [stop("Kathmandu", 1, 1400), stop("Syabrubesi", 2, 1460), stop("Bamboo", 3, 1970), stop("Lama Hotel", 3, 2380), stop("Bamboo", 5, 1970)] };

  it("goes from the last stop of the days before to the last stop of the day", () => {
    const summary = [1, 2, 3, 5].map((day) => routeOfDay(route, day)).map((leg) => [leg?.from?.name, leg?.to.name, leg?.climb]);
    expect(summary).toEqual([[undefined, "Kathmandu", null], ["Kathmandu", "Syabrubesi", 60], ["Syabrubesi", "Lama Hotel", 920], ["Lama Hotel", "Bamboo", -410]]);
  });

  it("is empty for days without a stop", () => {
    expect([routeOfDay(route, 4), routeOfDay(null, 1)]).toEqual([null, null]);
  });
});
