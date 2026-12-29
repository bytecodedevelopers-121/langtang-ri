import { Cloud, CloudFog, CloudLightning, CloudMoon, CloudRain, CloudSnow, CloudSun, Moon, Sun, type LucideIcon } from "lucide-react";
import { Container } from "@/components/ui/Container";
import { SectionHeading } from "@/components/ui/SectionHeading";
import type { HomeSections } from "@/features/site-pages/types/home.types";
import { getWeather } from "@/features/weather/api/get-weather";
import type { PlaceWeather, WeatherKind } from "@/features/weather/types/weather.types";

const icons: Record<WeatherKind, LucideIcon> = {
  clear: Sun,
  "partly-cloudy": CloudSun,
  cloudy: Cloud,
  fog: CloudFog,
  rain: CloudRain,
  snow: CloudSnow,
  storm: CloudLightning,
};

function iconFor({ kind, isDay }: PlaceWeather): LucideIcon {
  if (!isDay && kind === "clear") return Moon;
  if (!isDay && kind === "partly-cloudy") return CloudMoon;
  return icons[kind];
}

export async function WeatherUpdates({ heading }: HomeSections["weather"]) {
  const places = await getWeather();
  if (places.length === 0) return null;

  const today = new Intl.DateTimeFormat("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
    timeZone: "Asia/Kathmandu",
  }).format(new Date());

  return (
    <section id="weather" className="bg-linear-to-b from-white to-blush pt-10 pb-9">
      <Container>
        <SectionHeading title={heading} />
        <ul tabIndex={0} aria-label="Current weather by place" className="scrollbar-none mt-11 flex snap-x gap-6 overflow-x-auto xl:grid xl:grid-cols-8">
          {places.map((weather) => {
            const Icon = iconFor(weather);
            return (
              <li key={weather.place} className="relative flex min-h-[174px] w-[141px] shrink-0 snap-start flex-col items-center rounded-[20px] bg-linear-to-b from-[#001a33] to-[#00474a] px-2 py-4 text-center text-white xl:w-auto">
                <p className="text-[11px] text-white/80">{today}</p>
                <h3 className="text-xs font-semibold">{weather.place}</h3>
                <Icon aria-hidden="true" strokeWidth={1.1} className="my-auto size-16" />
                <p className="text-[11px] text-white/80">{weather.label}</p>
                <p className="text-3xl font-extralight">{weather.temperature}°<span className="sr-only">Celsius</span></p>
              </li>
            );
          })}
        </ul>
        <p className="mt-4 text-right text-xs text-muted">
          Weather data by <a href="https://open-meteo.com/" target="_blank" rel="noopener noreferrer" className="underline hover:text-brand">Open-Meteo.com</a>
        </p>
      </Container>
    </section>
  );
}
