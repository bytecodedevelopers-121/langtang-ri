export interface Point {
  x: number;
  y: number;
}

/** An SVG path that curves through every point. Keep in step with frontend/src/features/packages/lib/smooth-path.ts. */
export function smoothPath(points: Point[], isClosed: boolean): string {
  const [first] = points;
  if (!first || points.length < 2) return "";
  const loops = isClosed && points.length > 2;
  const at = (index: number): Point =>
    (loops ? points[(index + points.length) % points.length] : points[Math.min(Math.max(index, 0), points.length - 1)]) ?? first;
  const round = (value: number) => Math.round(value * 10) / 10;

  let path = `M${round(first.x)} ${round(first.y)}`;
  for (let index = 0; index < points.length - (loops ? 0 : 1); index++) {
    const [before, from, to, after] = [at(index - 1), at(index), at(index + 1), at(index + 2)];
    path += `C${round(from.x + (to.x - before.x) / 6)} ${round(from.y + (to.y - before.y) / 6)} ${round(to.x - (after.x - from.x) / 6)} ${round(to.y - (after.y - from.y) / 6)} ${round(to.x)} ${round(to.y)}`;
  }
  return path;
}
