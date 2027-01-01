/**
 * Compares the region saved for each package with where its pin really is. Reads JSON lines from standard input and changes nothing.
 * See README.md for the query that produces them.
 */
import { readFileSync } from "node:fs";
import { contains, readJson, regions } from "./areas.mjs";

const { features } = readJson("areas.geojson");
const packages = readFileSync(0, "utf8").split("\n").filter(Boolean).map((line) => JSON.parse(line));

let toCheck = 0;
for (const { slug, region, latitude, longitude } of packages) {
  const place = features.find(({ geometry }) => contains(geometry, longitude, latitude))?.properties;
  const known = regions.some((item) => item.slug === region);
  const found = place?.region ?? (place ? `no region (${place.district})` : "outside Nepal");
  const ok = known && place?.region === region;
  if (!ok) toCheck++;
  console.log(`${ok ? "ok   " : "CHECK"}  ${slug}: saved as ${region}${known ? "" : " (no such region)"}, pin in ${found}`);
}
console.log(`\n${packages.length} packages on the map, ${toCheck} to check. Nothing was changed.`);
