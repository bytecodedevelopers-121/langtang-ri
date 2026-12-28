import { mapRegions, type MapRegion } from "./map-regions";

type Point = [x: number, y: number];

/** The corners of a shape. The artwork only uses the commands M, L, H, V and Z. */
function toPoints(path: string): Point[] {
  const points: Point[] = [];
  let [x, y]: Point = [0, 0];
  for (const [, command, text = ""] of path.matchAll(/([MLHV])([^A-Z]*)/g)) {
    const numbers = (text.match(/-?\d*\.?\d+/g) ?? []).map(Number);
    const size = command === "H" || command === "V" ? 1 : 2;
    for (let i = 0; i < numbers.length; i += size) {
      if (command === "V") y = numbers[i]!;
      else x = numbers[i]!;
      if (size === 2) y = numbers[i + 1]!;
      points.push([x, y]);
    }
  }
  return points;
}

const shapes = mapRegions.map((region) => ({ region, points: toPoints(region.path) }));

/** Counts the borders crossed on the way out: an odd number means the point is inside. */
function isInside(points: Point[], x: number, y: number): boolean {
  let inside = false;
  points.forEach(([ax, ay], index) => {
    const [bx, by] = points.at(index - 1)!;
    if (ay > y !== by > y && x < ((bx - ax) * (y - ay)) / (by - ay) + ax) inside = !inside;
  });
  return inside;
}

/** The region drawn at a point of the map, if any. */
export const regionAt = ({ x, y }: { x: number; y: number }): MapRegion | undefined => shapes.find(({ points }) => isInside(points, x, y))?.region;
