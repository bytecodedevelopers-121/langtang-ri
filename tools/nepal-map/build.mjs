/** Builds the map of Nepal for the website, the admin and the API from official boundaries. See README.md. */
import { createHash } from "node:crypto";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import mapshaper from "mapshaper";
import { MAP_SIZE, projectToMap } from "../../frontend/src/features/regions/lib/map-projection.ts";
import { checkNames, regions, regionsOf } from "./areas.mjs";

const SOURCE = {
  url: "https://raw.githubusercontent.com/manishacharya60/nepal-geojson/d8dfe8c56fdd9ae08c369dff186bffad8bb8c5c3/Nepal_Administrative_Boundary_Local_Units.geojson",
  sha256: "b167d7fe5cbbbd7698ea129a56616d9da4ca7f73abfd6966a6e26e3dc34fb828",
};
const CACHE = new URL(".cache/local-units.geojson", import.meta.url);
const root = (path) => new URL(`../../${path}`, import.meta.url);

async function readSource() {
  if (!existsSync(CACHE)) {
    const response = await fetch(SOURCE.url);
    if (!response.ok) throw new Error(`The boundaries could not be downloaded: ${response.status}`);
    mkdirSync(new URL(".", CACHE), { recursive: true });
    writeFileSync(CACHE, Buffer.from(await response.arrayBuffer()));
  }
  const file = readFileSync(CACHE);
  if (createHash("sha256").update(file).digest("hex") !== SOURCE.sha256) throw new Error("The boundaries are not the checked version. Delete .cache and try again.");
  return JSON.parse(file);
}

const run = async (commands, input) =>
  Object.fromEntries(Object.entries(await mapshaper.applyCommands(commands, input)).map(([name, file]) => [name, JSON.parse(file)]));

const source = await readSource();
checkNames(source.features.map(({ properties }) => properties));
for (const feature of source.features) {
  const { DISTRICT } = feature.properties;
  const [region] = regionsOf(feature.properties);
  feature.properties = { area: region ?? `district:${DISTRICT}`, region: region ?? null, district: region ? null : DISTRICT };
}

// Neighbours are simplified together, so that they keep sharing one border.
const { "areas.json": areas, "map.json": drawn, "country.json": country, "labels.json": labels } = await run(
  `-i units.json snap -dissolve area copy-fields=region,district -clean
   -simplify interval=40 keep-shapes -clean -o areas.json format=geojson precision=0.00001
   -simplify interval=500 keep-shapes -clean -filter-islands min-area=3km2 -o map.json format=geojson precision=0.00001
   -dissolve + name=country -o country.json format=geojson precision=0.00001 target=country
   -points inner target=units -o labels.json format=geojson`,
  { "units.json": JSON.stringify(source) },
);

const ringsOf = ({ type, coordinates }) => (type === "Polygon" ? coordinates : coordinates.flat());
const toMap = ([longitude, latitude]) => {
  const { x, y } = projectToMap(latitude, longitude);
  return [x, y];
};
/** Rounding makes some corners land on the one before. */
const toLine = (points) => points.map(toMap).filter(([x, y], index, all) => index === 0 || x !== all[index - 1][0] || y !== all[index - 1][1]);
const draw = (points) => `M${points.map((point) => point.join(" ")).join("L")}`;
const toPath = (geometry) => ringsOf(geometry).map((ring) => `${draw(toLine(ring).slice(0, -1))}Z`).join("");
const round = (value) => Math.round(value * 10) / 10;

/** A long name goes on two lines, and one wider than its region goes below it. A letter is about 6 units wide. */
function placeName(name, [x, y], [, top, width, height]) {
  const lines = name.length > 16 && name.includes(" & ") ? name.replace(" & ", " &\n").split("\n") : [name];
  const fits = Math.max(...lines.map((line) => line.length)) * 6 <= width;
  return { lines, x, y: fits ? round(y - (lines.length - 1) * 7) : round(top + height + 12) };
}

const shapes = regions.map(({ slug, name, highlighted }) => {
  const { geometry } = drawn.features.find(({ properties }) => properties.region === slug);
  const label = labels.features.find(({ properties }) => properties.region === slug).geometry.coordinates;
  const points = ringsOf(geometry).flat().map(toMap);
  const [xs, ys] = [points.map(([x]) => x), points.map(([, y]) => y)];
  const [left, top] = [Math.min(...xs), Math.min(...ys)];
  const bounds = [left, top, round(Math.max(...xs) - left), round(Math.max(...ys) - top)];
  return { slug, name, highlighted, label: toMap(label), title: placeName(name, toMap(label), bounds), bounds, path: toPath(geometry) };
});
const others = drawn.features
  .filter(({ properties }) => properties.district)
  .map(({ properties, geometry }) => ({ name: properties.district, path: toPath(geometry) }))
  .sort((a, b) => a.name.localeCompare(b.name));

/** The border as two lines from the western end to the eastern one. */
function outline() {
  const [ring] = ringsOf((country.geometries?.[0] ?? country.features[0].geometry)).sort((a, b) => b.length - a.length);
  const points = ring.slice(0, -1);
  const at = (pick) => points.findIndex(([x]) => x === pick(...points.map(([longitude]) => longitude)));
  const fromWest = [...points.slice(at(Math.min)), ...points.slice(0, at(Math.min))];
  const east = fromWest.findIndex(([x]) => x === Math.max(...points.map(([longitude]) => longitude)));
  const lines = [fromWest.slice(0, east + 1), [fromWest[0], ...fromWest.slice(east).reverse()]];
  const height = (line) => line.reduce((sum, [, latitude]) => sum + latitude, 0) / line.length;
  return lines.sort((a, b) => height(b) - height(a)).map((line) => draw(toLine(line)));
}

const generated = "Generated by tools/nepal-map from official boundaries. Don't edit it: change tools/nepal-map/regions.json and build again.";
const regionsFile = `/** ${generated} */
export interface MapRegion {
  slug: string;
  name: string;
  /** Drawn in the brighter red. */
  highlighted: boolean;
  /** The middle of the widest part. */
  label: [x: number, y: number];
  /** The name as written on the map; x and y are for the first line. */
  title: { lines: string[]; x: number; y: number };
  bounds: [x: number, y: number, width: number, height: number];
  path: string;
}

export const MAP_VIEW_BOX = "${MAP_SIZE.x} ${MAP_SIZE.y} ${MAP_SIZE.width} ${MAP_SIZE.height}";

export const mapRegions: MapRegion[] = [
${shapes
  .map(
    ({ slug, name, highlighted, label, title, bounds, path }) => `  {
    slug: "${slug}",
    name: "${name}",
    highlighted: ${highlighted},
    label: [${label.join(", ")}],
    title: { lines: ${JSON.stringify(title.lines).replace('","', '", "')}, x: ${title.x}, y: ${title.y} },
    bounds: [${bounds.join(", ")}],
    path: "${path}",
  },`,
  )
  .join("\n")}
];

/** The rest of the country: districts, or the parts of them, outside every trekking region. */
export const otherDistricts: { name: string; path: string }[] = [
${others.map(({ name, path }) => `  { name: "${name}", path: "${path}" },`).join("\n")}
];
`;

const [north, south] = outline();
writeFileSync(root("frontend/src/features/regions/data/map-regions.ts"), regionsFile);
writeFileSync(root("admin/src/lib/nepalMap/map-regions.ts"), regionsFile);
writeFileSync(
  root("frontend/src/features/regions/data/map-outline.ts"),
  `/** Nepal's border as two lines, north and south, each from west to east. ${generated} */\nexport const MAP_OUTLINE = [\n  "${north}",\n  "${south}",\n] as const;\n`,
);
writeFileSync(
  root("backend/src/modules/package/map-regions.ts"),
  `/**\n * The regions drawn on the map of Nepal. Each needs a shape, so they aren't editable.\n * ${generated}\n */\nexport const MAP_REGIONS = [\n${regions.map(({ slug }) => `  '${slug}',`).join("\n")}\n] as const;\n`,
);
const { bbox, ...collection } = areas;
writeFileSync(
  new URL("areas.geojson", import.meta.url),
  `{"type":"${collection.type}","features":[\n${collection.features.map(({ properties: { region, district }, geometry }) => JSON.stringify({ type: "Feature", properties: { region, district }, geometry })).join(",\n")}\n]}\n`,
);
console.log(`${shapes.length} regions and ${others.length} other districts. Parts per region: ${drawn.features.filter(({ properties }) => properties.region).map(({ properties, geometry }) => `${properties.region} ${ringsOf(geometry).length}`).join(", ")}`);
