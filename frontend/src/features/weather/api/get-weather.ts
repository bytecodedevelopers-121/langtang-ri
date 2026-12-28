import "server-only";
import { env } from "@/lib/env";
import { describeWeather } from "../lib/describe-weather";
import type { PlaceWeather } from "../types/weather.types";

/** Elevation matters: without it the forecast is for the average height of the area. */
const PLACES = [
  { name: "Kathmandu", latitude: 27.7172, longitude: 85.324, elevation: 1400 },
  { name: "Kyanjin Gompa", latitude: 28.2116, longitude: 85.5665, elevation: 3870 },
  { name: "Namche Bazaar", latitude: 27.8069, longitude: 86.714, elevation: 3440 },
  { name: "Everest Base Camp", latitude: 28.0043, longitude: 86.8557, elevation: 5364 },
  { name: "Annapurna Base Camp", latitude: 28.5308, longitude: 83.8781, elevation: 4130 },
  { name: "Pokhara", latitude: 28.2096, longitude: 83.9856, elevation: 822 },
  { name: "Lo Manthang", latitude: 29.183, longitude: 83.957, elevation: 3840 },
  { name: "Lhasa", latitude: 29.652, longitude: 91.1721, elevation: 3650 },
];

interface OpenMeteoResult {
  current: { temperature_2m: number; weather_code: number; is_day: number };
}

/** Current weather for the main trekking stops, refreshed every 30 minutes. Empty if the service is down. */
export async function getWeather(): Promise<PlaceWeather[]> {
  const list = (key: "latitude" | "longitude" | "elevation") => PLACES.map((place) => place[key]).join(",");
  const params = new URLSearchParams({
    latitude: list("latitude"),
    longitude: list("longitude"),
    elevation: list("elevation"),
    current: "temperature_2m,weather_code,is_day",
  });
  if (env.OPEN_METEO_API_KEY) params.set("apikey", env.OPEN_METEO_API_KEY);
  const host = env.OPEN_METEO_API_KEY ? "customer-api.open-meteo.com" : "api.open-meteo.com";

  try {
    const response = await fetch(`https://${host}/v1/forecast?${params}`, {
      signal: AbortSignal.timeout(6_000),
      next: { revalidate: 1800, tags: ["weather"] },
    });
    if (!response.ok) throw new Error(`status ${response.status}`);

    const results = (await response.json()) as OpenMeteoResult[];
    return PLACES.flatMap(({ name }, index) => {
      const current = results[index]?.current;
      if (!current) return [];
      return [
        {
          place: name,
          temperature: Math.round(current.temperature_2m),
          isDay: current.is_day === 1,
          ...describeWeather(current.weather_code),
        },
      ];
    });
  } catch (error) {
    console.error(`[weather] ${error instanceof Error ? error.message : String(error)}`);
    return [];
  }
}
