import { describe, expect, it } from "vitest";
import backendRegions from "../../../../backend/src/modules/package/map-regions.ts?raw";
import websiteSeo from "../../../../frontend/src/config/page-seo.ts?raw";
import adminSeo from "../../constants/PAGE_SEO.ts?raw";
import websiteProjection from "../../../../frontend/src/features/regions/lib/map-projection.ts?raw";
import websiteRegions from "../../../../frontend/src/features/regions/data/map-regions.ts?raw";
import { formatCoordinates, isInNepal, parseCoordinates } from "./coordinates";
import { mapToGps, projectToMap } from "./map-projection";
import { mapRegions } from "./map-regions";
import adminProjection from "./map-projection.ts?raw";
import adminRegions from "./map-regions.ts?raw";
import { isOnMap, regionAt } from "./regionAt";

it("shows the same search engine texts as the website uses", () => expect(adminSeo).toBe(websiteSeo));

describe("map of Nepal", () => {
  it("is the same in the admin, the website and the backend", () => {
    expect(adminRegions).toBe(websiteRegions);
    expect(adminProjection).toBe(websiteProjection);
    expect([...backendRegions.matchAll(/^ {2}'([^']+)',$/gm)].map(([, slug]) => slug)).toEqual(mapRegions.map(({ slug }) => slug));
  });

  it("finds the region of a place", () => {
    const find = (latitude: number, longitude: number) => regionAt(projectToMap(latitude, longitude))?.slug;
    expect(find(28.53, 83.878)).toBe("annapurna");
    expect(find(28.21, 85.545)).toBe("langtang");
    expect(find(29.183, 83.958)).toBe("mustang");
    expect(find(27.58, 84.49)).toBe("chitwan");
    expect(find(28.4001, 83.69)).toBe("annapurna"); // Ghorepani
    expect(find(28.49, 83.05)).toBe("dhorpatan");
    expect(find(28.66, 84.52)).toBe("manaslu"); // Larkya La
    expect(find(28.5, 85.1)).toBe("manaslu"); // Tsum Valley
    expect(find(29.53, 82.09)).toBe("rara-jumla");
    expect(find(27.717, 85.324)).toBe("kathmandu-valley");
    expect(find(28.0043, 86.857)).toBe("everest");
    expect(find(30.234, 81.028)).toBe("api-saipal"); // Lipulekh
    expect(find(26.5, 82)).toBeUndefined();
    for (const { slug, label } of mapRegions) expect(regionAt({ x: label[0], y: label[1] })?.slug).toBe(slug);
  });

  it("knows districts without a region from places outside Nepal", () => {
    const palpa = projectToMap(27.727, 83.5554);
    expect(regionAt(palpa)).toBeUndefined();
    expect(isOnMap(palpa)).toBe(true);
    expect(isOnMap(projectToMap(26.5, 82))).toBe(false);
  });

  it("reads coordinates as Google Maps copies them, and refuses the rest", () => {
    expect(parseCoordinates("28.530012, 83.878034")).toEqual({ latitude: 28.530012, longitude: 83.878034 });
    expect(parseCoordinates("(28.53, 83.878)")).toEqual({ latitude: 28.53, longitude: 83.878 });
    expect(parseCoordinates(" 28.53 83.878 ")).toEqual({ latitude: 28.53, longitude: 83.878 });
    for (const text of ["", "28.53", "28.53,", "Annapurna", "28.53, 83.878, 4130", "28°31'N 83°52'E"]) expect(parseCoordinates(text), text).toBeNull();
    expect(isInNepal({ latitude: 28.53, longitude: 83.878 })).toBe(true);
    expect(isInNepal({ latitude: 83.878, longitude: 28.53 })).toBe(false);
    const gps = mapToGps({ x: 688.7, y: 403.7 });
    expect(parseCoordinates(formatCoordinates(gps))).toEqual(gps);
  });
});
