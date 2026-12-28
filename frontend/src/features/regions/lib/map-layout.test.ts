import { describe, expect, it } from "vitest";
import { mapRegions } from "../data/map-regions";
import { samplePackages } from "@/features/packages/data/sample-packages";
import { CARD, MAX_CARDS, placeTreks, zoomTo } from "./map-layout";
import { MAP_SIZE, mapToGps, projectToMap } from "./map-projection";

const region = (slug: string) => mapRegions.find((item) => item.slug === slug)!;

describe("hero map", () => {
  it("places every sample trek in or beside its region", () => {
    for (const { region: slug, latitude, longitude } of samplePackages.flatMap(({ mapLocation }) => mapLocation ?? [])) {
      const { x, y } = projectToMap(latitude, longitude);
      const [left, top, width, height] = region(slug).bounds;
      expect(x).toBeGreaterThan(left);
      expect(x).toBeLessThan(left + width);
      expect(y).toBeGreaterThan(top);
      expect(y).toBeLessThan(top + height);
    }
  });

  it("turns a place on the map back into the same GPS position", () => {
    const { latitude, longitude } = mapToGps(projectToMap(28.53, 83.878));
    expect(latitude).toBeCloseTo(28.53, 2);
    expect(longitude).toBeCloseTo(83.878, 2);
  });

  it("keeps cards on the map and apart, however many treks a region has", () => {
    const [x, y] = region("everest").label;
    for (let count = 0; count <= 12; count++) {
      const treks = Array.from({ length: count }, (_, index) => ({ slug: `trek-${index}`, name: "Trek", days: 1, price: 1, region: "everest", x: x + index, y: y + 90 }));
      const placed = placeTreks(treks, zoomTo(region("everest")));
      expect(placed).toHaveLength(Math.min(count, MAX_CARDS));
      for (const side of ["left", "right"]) {
        const tops = placed.filter((item) => item.side === side).map(({ card }) => card.y);
        tops.forEach((top, index) => {
          expect(top).toBeGreaterThanOrEqual(0);
          expect(top + CARD.height).toBeLessThanOrEqual(MAP_SIZE.height);
          if (index > 0) expect(top - (tops[index - 1] ?? 0)).toBeGreaterThanOrEqual(CARD.height);
        });
      }
    }
  });
});
