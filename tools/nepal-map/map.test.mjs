import assert from "node:assert/strict";
import { test } from "node:test";
import { mapRegions, otherDistricts } from "../../frontend/src/features/regions/data/map-regions.ts";
import { projectToMap } from "../../frontend/src/features/regions/lib/map-projection.ts";
import { contains, readJson, regions } from "./areas.mjs";

const { features } = readJson("areas.geojson");
const at = (latitude, longitude) => features.find(({ geometry }) => contains(geometry, longitude, latitude))?.properties;

const PLACES = {
  "api-saipal": { "Api": [30.004, 80.928], Kuti: [30.31, 80.76], Kalapani: [30.21, 80.98], Lipulekh: [30.234, 81.028], "Chainpur (Bajhang)": [29.55, 81.2] },
  humla: { Simikot: [29.97, 81.82], Hilsa: [30.15, 81.33], "Halji (Limi Valley)": [30.23, 81.6] },
  "rara-jumla": { "Rara Lake": [29.53, 82.09], "Jumla airport": [29.274, 82.193] },
  dolpo: { Dunai: [28.95, 82.89], "Phoksundo Lake": [29.19, 82.95], "Shey Gompa": [29.36, 82.95], "Dho Tarap": [29.17, 83.2], Kanjiroba: [29.373, 82.641] },
  dhorpatan: { Dhorpatan: [28.49, 83.05], "Dhaulagiri I": [28.697, 83.493], "Dhaulagiri Base Camp": [28.7, 83.41] },
  mustang: { "Lo Manthang": [29.183, 83.958], Jomsom: [28.78, 83.72], Muktinath: [28.82, 83.87] },
  annapurna: {
    "Annapurna Base Camp": [28.53, 83.878], "Annapurna I": [28.5961, 83.8203], Ghorepani: [28.4, 83.7], "Poon Hill": [28.4, 83.69], Ghandruk: [28.376, 83.807],
    "Mardi Himal": [28.46, 83.92], Pokhara: [28.21, 83.985], Manang: [28.667, 84.02], "Nar Phu": [28.7, 84.27], Besisahar: [28.23, 84.38],
  },
  manaslu: { Manaslu: [28.5497, 84.5597], Samagaon: [28.59, 84.64], "Larkya La": [28.66, 84.52], "Tsum Valley": [28.5, 85.1], "Soti Khola": [28.18, 84.87], Bhimthang: [28.63, 84.47] },
  langtang: { Syabrubesi: [28.16, 85.34], "Kyanjin Gompa": [28.21, 85.565], "Langtang Lirung": [28.2572, 85.5158], Gosaikunda: [28.08, 85.415], Helambu: [28.02, 85.54], "Tamang Heritage Trail": [28.24, 85.3] },
  "kathmandu-valley": { Kathmandu: [27.717, 85.324], Patan: [27.67, 85.325], Bhaktapur: [27.672, 85.428], Nagarkot: [27.715, 85.52] },
  rolwaling: { Beding: [27.9, 86.37], "Tsho Rolpa": [27.86, 86.48], Jiri: [27.63, 86.23] },
  everest: { Lukla: [27.687, 86.73], Namche: [27.805, 86.71], "Everest Base Camp": [28.0043, 86.857], Gokyo: [27.954, 86.694], "Pikey Peak": [27.56, 86.43] },
  makalu: { "Makalu Base Camp": [27.86, 87.09], Tumlingtar: [27.315, 87.19] },
  kanchenjunga: { "Kanchenjunga north base camp": [27.79, 88.05], Taplejung: [27.35, 87.67], "Olangchung Gola": [27.68, 87.78] },
  chitwan: { Sauraha: [27.58, 84.49] },
  lumbini: { "Maya Devi Temple": [27.4696, 83.2758], Tilaurakot: [27.576, 83.054] },
  bardia: { "Bardia National Park": [28.45, 81.35] },
};
/** Lowland and hill towns that no trekking region may reach. */
const ELSEWHERE = {
  Dhangadhi: [28.7, 80.59], Mahendranagar: [28.96, 80.18], Nepalgunj: [28.05, 81.62], Janakpur: [26.73, 85.92], Birgunj: [27.01, 84.88], Biratnagar: [26.45, 87.28],
  Rajbiraj: [26.54, 86.75], Bhadrapur: [26.54, 88.09], Ilam: [26.91, 87.93], "Gorkha town": [28.0, 84.63], Ghorahi: [28.04, 82.48],
};
const TERAI = [
  "Jhapa", "Morang", "Sunsari", "Saptari", "Siraha", "Dhanusha", "Mahottari", "Sarlahi", "Rautahat", "Bara", "Parsa", "Chitawan", "Nawalpur", "Parasi",
  "Rupandehi", "Kapilbastu", "Dang", "Banke", "Bardiya", "Kailali", "Kanchanpur",
];

test("known places are in their region, on the boundaries and on the drawn map", () => {
  assert.deepEqual(Object.keys(PLACES).sort(), regions.map(({ slug }) => slug).sort());
  for (const [slug, places] of Object.entries(PLACES)) {
    const { path } = mapRegions.find((region) => region.slug === slug);
    const drawn = { type: "Polygon", coordinates: path.split("Z").filter(Boolean).map((ring) => ring.slice(1).split("L").map((point) => point.split(" ").map(Number))) };
    for (const [place, [latitude, longitude]] of Object.entries(places)) {
      assert.equal(at(latitude, longitude)?.region, slug, place);
      const { x, y } = projectToMap(latitude, longitude);
      assert.ok(contains(drawn, x, y), `${place} on the drawn map`);
    }
  }
});

test("towns elsewhere are in no region", () => {
  for (const [town, position] of Object.entries(ELSEWHERE)) assert.equal(at(...position)?.region, null, town);
});

test("only the lowland parks and Lumbini reach into the Terai", () => {
  for (const { slug, areas } of regions) {
    const lowland = areas.filter(({ district }) => TERAI.includes(district));
    if (["chitwan", "lumbini", "bardia"].includes(slug)) continue;
    assert.deepEqual(lowland, [], slug);
  }
});

test("covers all of Nepal without gaps or overlaps, in the official size", () => {
  const radius = 6371.0072;
  const radians = Math.PI / 180;
  const area = ({ type, coordinates }) =>
    (type === "Polygon" ? [coordinates] : coordinates).flat().reduce((sum, ring) => {
      const points = ring.map(([x, y]) => [radius * x * radians, radius * Math.sin(y * radians)]);
      return sum + points.slice(1).reduce((total, [x, y], index) => total + (points[index][0] * y - x * points[index][1]) / 2, 0);
    }, 0);
  const total = Math.abs(features.reduce((sum, { geometry }) => sum + area(geometry), 0));
  assert.ok(Math.abs(total - 147516) / 147516 < 0.01, `${total} km²`);

  const boxes = features.map(({ geometry }) => {
    const points = geometry.coordinates.flat(geometry.type === "Polygon" ? 1 : 2);
    const [xs, ys] = [points.map(([x]) => x), points.map(([, y]) => y)];
    return { geometry, west: Math.min(...xs), east: Math.max(...xs), south: Math.min(...ys), north: Math.max(...ys) };
  });
  let inNepal = 0;
  for (let latitude = 26.3; latitude < 30.5; latitude += 0.0371) {
    for (let longitude = 80; longitude < 88.3; longitude += 0.0371) {
      const found = boxes.filter(
        ({ geometry, west, east, south, north }) => longitude >= west && longitude <= east && latitude >= south && latitude <= north && contains(geometry, longitude, latitude),
      );
      assert.ok(found.length <= 1, `overlap at ${latitude}, ${longitude}`);
      inNepal += found.length;
    }
  }
  // One point stands for this much land, so a gap would make the count fall short of the area.
  const perPoint = (0.0371 * radians * radius) ** 2 * Math.cos(28.2 * radians);
  assert.ok(Math.abs(inNepal * perPoint - total) / total < 0.01, `${inNepal * perPoint} of ${total} km²`);
});

test("draws every district, and each region as one piece", () => {
  const districts = new Set([...regions.flatMap(({ areas }) => areas.map(({ district }) => district)), ...otherDistricts.map(({ name }) => name)]);
  assert.equal(districts.size, 77);
  for (const { slug, path } of mapRegions) assert.equal(path.split("M").length - 1, 1, slug);
});
