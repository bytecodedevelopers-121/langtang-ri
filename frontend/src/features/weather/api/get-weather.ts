import "server-only";
import { env } from "@/lib/env";
import { describeWeather } from "../lib/describe-weather";
import type { PlaceWeather, WeatherPlace } from "../types/weather.types";

interface OpenMeteoResult {
  current: { temperature_2m: number; weather_code: number; is_day: number };
}

/** Current weather for these places, in the same order, refreshed every 30 minutes. Empty if the service is down. */
export async function getWeather(places: WeatherPlace[]): Promise<PlaceWeather[]> {
  if (places.length === 0) return [];
  const list = (key: "latitude" | "longitude" | "elevation") => places.map((place) => place[key]).join(",");
  const params = new URLSearchParams({
    latitude: list("latitude"),
    longitude: list("longitude"),
    // Without it the forecast is for the average height of the area.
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

    // One place comes back on its own, several as a list.
    const results = [(await response.json()) as OpenMeteoResult | OpenMeteoResult[]].flat();
    return places.flatMap(({ place }, index) => {
      const current = results[index]?.current;
      if (!current) return [];
      return [{ place, temperature: Math.round(current.temperature_2m), isDay: current.is_day === 1, ...describeWeather(current.weather_code) }];
    });
  } catch (error) {
    console.error(`[weather] ${error instanceof Error ? error.message : String(error)}`);
    return [];
  }
}
