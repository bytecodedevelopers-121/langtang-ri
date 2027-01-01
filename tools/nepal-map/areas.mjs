import { readFileSync } from "node:fs";

export const readJson = (path) => JSON.parse(readFileSync(new URL(path, import.meta.url), "utf8"));
export const regions = readJson("regions.json");

const covers = ({ district, only, except }, unit) =>
  unit.DISTRICT === district && (!only || only.includes(unit.LOCAL)) && !except?.includes(unit.LOCAL);

/** Slugs of the regions that a local unit belongs to. More than one is a mistake in regions.json. */
export const regionsOf = (unit) => regions.filter(({ areas }) => areas.some((area) => covers(area, unit))).map(({ slug }) => slug);

/** Stops on names that aren't in the source, which would otherwise leave a hole in a region without a word. */
export function checkNames(units) {
  for (const { slug, areas } of regions) {
    for (const { district, only = [], except = [] } of areas) {
      const names = units.filter((unit) => unit.DISTRICT === district).map(({ LOCAL }) => LOCAL);
      if (names.length === 0) throw new Error(`${slug}: there is no district "${district}"`);
      for (const name of [...only, ...except]) if (!names.includes(name)) throw new Error(`${slug}: ${district} has no "${name}"`);
    }
  }
  for (const unit of units) if (regionsOf(unit).length > 1) throw new Error(`${unit.DISTRICT}, ${unit.LOCAL} is in more than one region: ${regionsOf(unit)}`);
}

/** Even-odd rule over every ring, so holes and separate parts count correctly. */
export function contains({ type, coordinates }, longitude, latitude) {
  let inside = false;
  for (const ring of type === "Polygon" ? coordinates : coordinates.flat()) {
    ring.forEach(([ax, ay], index) => {
      const [bx, by] = ring.at(index - 1);
      if (ay > latitude !== by > latitude && longitude < ((bx - ax) * (latitude - ay)) / (by - ay) + ax) inside = !inside;
    });
  }
  return inside;
}
