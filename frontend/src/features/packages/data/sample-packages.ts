import type { MapLocation, Season, TravelPackage } from "../types/package.types";

const nepal = { slug: "nepal", name: "Nepal" };
const tibet = { slug: "tibet", name: "Tibet" };
const bhutan = { slug: "bhutan", name: "Bhutan" };
const trekking = { slug: "trekking", name: "Trekking" };
const hiking = { slug: "hiking", name: "Hiking" };
const cycling = { slug: "cycling", name: "Cycling" };
const safari = { slug: "jungle-safari", name: "Jungle Safari" };
const helicopter = { slug: "helicopter-tour", name: "Helicopter Tour" };

const photos = ["trek-suspension-bridge", "trek-forest-trail", "trek-ridge-walk"];
const reviews = { rating: 5, count: 1 };

const treks: [slug: string, name: string, days: number, price: number, seasons: Season[]][] = [
  ["everest-panorama", "Everest Panorama Trek", 11, 1225, ["Apr-May", "Jun-Aug", "Sep-Dec"]],
  ["ghorepani-poon-hill", "Ghorepani Poon Hill Trek", 5, 569, ["Jan-Mar", "Apr-May", "Sep-Dec"]],
  ["langtang-valley", "Langtang Valley Trek", 7, 690, ["Jan-Mar", "Apr-May", "Sep-Dec"]],
  ["mardi-himal", "Mardi Himal Trek", 6, 610, ["Jan-Mar", "Apr-May", "Sep-Dec"]],
  ["tamang-heritage", "Tamang Heritage Trail", 8, 720, ["Jan-Mar", "Jun-Aug", "Sep-Dec"]],
  ["annapurna-base-camp", "Annapurna Base Camp Trek", 10, 890, ["Apr-May", "Sep-Dec"]],
  ["everest-base-camp", "Everest Base Camp Trek", 14, 1390, ["Apr-May", "Sep-Dec"]],
  ["upper-mustang", "Upper Mustang Trek", 14, 1850, ["Jun-Aug", "Apr-May"]],
  ["nar-phu-valley", "Nar Phu Valley Trek", 12, 1450, ["Jun-Aug", "Sep-Dec"]],
  ["pikey-peak", "Pikey Peak Trek", 7, 640, ["Jan-Mar", "Jun-Aug"]],
];

const mapLocations: Record<string, MapLocation> = {
  "everest-panorama": { region: "everest", latitude: 27.836, longitude: 86.764 },
  "everest-base-camp": { region: "everest", latitude: 27.99, longitude: 86.852 },
  "everest-by-helicopter": { region: "everest", latitude: 27.92, longitude: 86.7 },
  "pikey-peak": { region: "everest", latitude: 27.56, longitude: 86.43 },
  "langtang-valley": { region: "langtang", latitude: 28.21, longitude: 85.545 },
  "tamang-heritage": { region: "langtang", latitude: 28.24, longitude: 85.3 },
  "kathmandu-valley-ride": { region: "kathmandu-valley", latitude: 27.717, longitude: 85.324 },
  "annapurna-base-camp": { region: "annapurna", latitude: 28.53, longitude: 83.878 },
  "mardi-himal": { region: "annapurna", latitude: 28.46, longitude: 83.92 },
  "ghorepani-poon-hill": { region: "annapurna", latitude: 28.4, longitude: 83.69 },
  "nar-phu-valley": { region: "annapurna", latitude: 28.7, longitude: 84.27 },
  "upper-mustang": { region: "mustang", latitude: 29.183, longitude: 83.958 },
  "chitwan-safari": { region: "chitwan", latitude: 27.58, longitude: 84.49 },
};

const packages: Omit<TravelPackage, "id" | "mapLocation" | "weather" | "imageAlt" | "metaTitle" | "metaDescription">[] = [
  ...treks.map(([slug, name, days, price, seasons], index) => ({
    slug,
    name,
    days,
    price,
    seasons,
    image: `/images/home/${photos[index % photos.length]}.webp`,
    destination: nepal,
    activity: trekking,
    isFeatured: true,
    reviews,
  })),
  { slug: "mount-kailash", name: "Mount Kailash Trek", days: 15, price: 2890, seasons: ["Apr-May", "Jun-Aug"], image: "/images/home/destination-tibet.webp", destination: tibet, activity: trekking, isFeatured: false, reviews },
  { slug: "lhasa-monasteries", name: "Lhasa Monasteries Hike", days: 8, price: 1690, seasons: ["Apr-May", "Sep-Dec"], image: "/images/home/trek-ridge-walk.webp", destination: tibet, activity: hiking, isFeatured: false, reviews },
  { slug: "druk-path", name: "Druk Path Trek", days: 6, price: 1980, seasons: ["Apr-May", "Sep-Dec"], image: "/images/home/destination-bhutan.webp", destination: bhutan, activity: trekking, isFeatured: false, reviews },
  { slug: "tigers-nest", name: "Tiger’s Nest Hike", days: 4, price: 1280, seasons: ["Jan-Mar", "Sep-Dec"], image: "/images/home/trek-forest-trail.webp", destination: bhutan, activity: hiking, isFeatured: false, reviews },
  { slug: "chitwan-safari", name: "Chitwan Jungle Safari", days: 3, price: 320, seasons: ["Jan-Mar", "Sep-Dec"], image: "/images/home/adventure-safari.webp", destination: nepal, activity: safari, isFeatured: false, reviews },
  { slug: "kathmandu-valley-ride", name: "Kathmandu Valley Ride", days: 4, price: 450, seasons: ["Jan-Mar", "Apr-May"], image: "/images/home/adventure-cycling.webp", destination: nepal, activity: cycling, isFeatured: false, reviews },
  { slug: "everest-by-helicopter", name: "Everest by Helicopter", days: 1, price: 1250, seasons: ["Jan-Mar", "Sep-Dec"], image: "/images/home/adventure-helicopter.webp", destination: nepal, activity: helicopter, isFeatured: false, reviews },
];

export const samplePackages: TravelPackage[] = packages.map((item) => ({ ...item, id: item.slug, mapLocation: mapLocations[item.slug] ?? null, weather: null, imageAlt: "", metaTitle: "", metaDescription: "" }));
