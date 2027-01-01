import type { WeatherPlace } from "../types/weather.types";

/** Well-known stops that fill the home page's weather section after the places chosen in the packages. */
export const otherPlaces: WeatherPlace[] = [
  { place: "Kathmandu", latitude: 27.7172, longitude: 85.324, elevation: 1400 },
  { place: "Kyanjin Gompa", latitude: 28.2116, longitude: 85.5665, elevation: 3870 },
  { place: "Namche Bazaar", latitude: 27.8069, longitude: 86.714, elevation: 3440 },
  { place: "Everest Base Camp", latitude: 28.0043, longitude: 86.8557, elevation: 5364 },
  { place: "Annapurna Base Camp", latitude: 28.5308, longitude: 83.8781, elevation: 4130 },
  { place: "Pokhara", latitude: 28.2096, longitude: 83.9856, elevation: 822 },
  { place: "Lo Manthang", latitude: 29.183, longitude: 83.957, elevation: 3840 },
  { place: "Lhasa", latitude: 29.652, longitude: 91.1721, elevation: 3650 },
  { place: "Lukla", latitude: 27.6869, longitude: 86.7314, elevation: 2860 },
  { place: "Gosaikunda", latitude: 28.0833, longitude: 85.4167, elevation: 4380 },
  { place: "Manang", latitude: 28.6667, longitude: 84.0167, elevation: 3540 },
  { place: "Jomsom", latitude: 28.7804, longitude: 83.723, elevation: 2740 },
  { place: "Ghorepani", latitude: 28.4025, longitude: 83.6995, elevation: 2870 },
  { place: "Sauraha, Chitwan", latitude: 27.58, longitude: 84.495, elevation: 185 },
  { place: "Lumbini", latitude: 27.484, longitude: 83.276, elevation: 150 },
];
