import { mapRegions, otherDistricts, type MapRegion } from "./map-regions";

type Point = [x: number, y: number];

/** The corners of a shape's parts. The build only uses the commands M, L and Z. */
const toRings = (path: string): Point[][] =>
  path
    .split("Z")
    .filter(Boolean)
    .map((ring) =>
      ring
        .slice(1)
        .split("L")
        .map((point) => point.split(" ").map(Number) as Point),
    );

const shapes = mapRegions.map((region) => ({ region, rings: toRings(region.path) }));
const others = otherDistricts.map(({ path }) => toRings(path));

/** Counts the borders crossed on the way out: an odd number means the point is inside. */
function isInside(rings: Point[][], { x, y }: { x: number; y: number }): boolean {
  let inside = false;
  for (const ring of rings) {
    ring.forEach(([ax, ay], index) => {
      const [bx, by] = ring.at(index - 1)!;
      if (ay > y !== by > y && x < ((bx - ax) * (y - ay)) / (by - ay) + ax) inside = !inside;
    });
  }
  return inside;
}

/** The region drawn at a point of the map, if any. */
export const regionAt = (point: { x: number; y: number }): MapRegion | undefined => shapes.find(({ rings }) => isInside(rings, point))?.region;

/** Whether a point is in Nepal, also in a district without a region. */
export const isOnMap = (point: { x: number; y: number }): boolean => regionAt(point) !== undefined || others.some((rings) => isInside(rings, point));
