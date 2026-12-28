/** Keep the same as the other copy: frontend/src/features/regions/lib and admin/src/lib/nepalMap. A test in the admin compares them. */

/** The map's own size. Its shapes are drawn in these units, starting from `x` and `y`. */
export const MAP_SIZE = { x: 198, y: 122, width: 1045, height: 596 };

interface Point {
  x: number;
  y: number;
}

const RADIANS = Math.PI / 180;
// Fitted to the artwork's border: right to within a few units. Work these out again if the shapes change.
const SCALE = { x: 7311.8, y: 7281.8 };
const ORIGIN = { x: -10015.4, y: 4189.5 };

/** Rounded because the server and the browser can differ in the last decimals. */
const round = (value: number, decimals: number) => Number(value.toFixed(decimals));

/** Turns a GPS position into map units. */
export function projectToMap(latitude: number, longitude: number): Point {
  const mercatorY = Math.log(Math.tan(Math.PI / 4 + (latitude * RADIANS) / 2));
  return { x: round(ORIGIN.x + SCALE.x * longitude * RADIANS, 1), y: round(ORIGIN.y - SCALE.y * mercatorY, 1) };
}

/** The opposite. Four decimals are about 10 metres. */
export function mapToGps({ x, y }: Point): { latitude: number; longitude: number } {
  const mercatorY = (ORIGIN.y - y) / SCALE.y;
  return {
    latitude: round((2 * Math.atan(Math.exp(mercatorY)) - Math.PI / 2) / RADIANS, 4),
    longitude: round((x - ORIGIN.x) / SCALE.x / RADIANS, 4),
  };
}
