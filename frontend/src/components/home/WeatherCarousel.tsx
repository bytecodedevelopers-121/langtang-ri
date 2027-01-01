"use client";

import { ArrowLeft, ArrowRight, Cloud, CloudFog, CloudLightning, CloudMoon, CloudRain, CloudSnow, CloudSun, Moon, Sun, type LucideIcon } from "lucide-react";
import type { PlaceWeather, WeatherKind } from "@/features/weather/types/weather.types";
import { useScrollCarousel } from "@/hooks/useScrollCarousel";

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

const pagerButton =
  "grid size-11 place-items-center rounded-full bg-brand text-white transition-colors hover:bg-brand-dark disabled:border disabled:border-line disabled:bg-white disabled:text-muted";

export function WeatherCarousel({ places, today }: { places: PlaceWeather[]; today: string }) {
  const { ref, index, stops, visible, goTo } = useScrollCarousel<HTMLUListElement>();

  return (
    <>
      <ul ref={ref} tabIndex={0} aria-label="Current weather by place" className="scrollbar-none relative mt-11 flex snap-x gap-6 overflow-x-auto">
        {places.map((weather) => {
          const Icon = iconFor(weather);
          return (
            <li key={weather.place} className="flex min-h-[174px] w-[141px] shrink-0 snap-start flex-col items-center rounded-[20px] bg-linear-to-b from-[#001a33] to-[#00474a] px-2 py-4 text-center text-white xl:w-[calc((100%-168px)/8)]">
              <p className="text-[11px] text-white/80">{today}</p>
              <h3 className="text-xs font-semibold wrap-anywhere">{weather.place}</h3>
              <Icon aria-hidden="true" strokeWidth={1.1} className="my-auto size-16" />
              <p className="text-[11px] text-white/80">{weather.label}</p>
              <p className="text-3xl font-extralight">{weather.temperature}°<span className="sr-only">Celsius</span></p>
            </li>
          );
        })}
      </ul>
      <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
        <p className="text-xs text-muted">
          Weather data by <a href="https://open-meteo.com/" target="_blank" rel="noopener noreferrer" className="underline hover:text-brand">Open-Meteo.com</a>
        </p>
        {stops > 1 && (
          <div className="flex gap-3">
            <button type="button" aria-label="Previous places" disabled={index === 0} onClick={() => goTo(Math.max(0, index - visible))} className={pagerButton}>
              <ArrowLeft aria-hidden="true" className="size-5" />
            </button>
            <button type="button" aria-label="More places" disabled={index >= stops - 1} onClick={() => goTo(Math.min(stops - 1, index + visible))} className={pagerButton}>
              <ArrowRight aria-hidden="true" className="size-5" />
            </button>
          </div>
        )}
      </div>
    </>
  );
}
