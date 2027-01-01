"use client";

import { Navigation } from "lucide-react";
import { useState, type ReactNode } from "react";
import type { RouteMap, RouteStop } from "@/features/packages/types/package-details.types";
import { cn } from "@/lib/utils";
import { StayCard } from "./StayCard";

const labelPosition: Record<RouteStop["label"], string> = {
  above: "right-full bottom-full origin-bottom-right rotate-40",
  below: "top-full left-full origin-top-left rotate-40",
  right: "top-1/2 left-full ml-2 -translate-y-1/2",
};

/** The route map. Choosing a stop shows where travellers sleep that night. An `action` goes below the stay. */
export function RouteExplorer({ route, action }: { route: RouteMap; action?: ReactNode }) {
  const { viewBox, lines, stops, startAt } = route;
  const [selected, setSelected] = useState(startAt);
  const stop = stops[selected] ?? stops[0];
  if (!stop) return null;

  return (
    <div className="grid gap-7 print:hidden lg:grid-cols-[minmax(0,872fr)_minmax(0,418fr)] lg:items-center">
      {/* Names would be too small to read if the map shrank to a phone, so it scrolls sideways instead. On the hero it has no frame, and leaves room for names above it on low screens. */}
      <div className="overflow-x-auto bg-blush in-data-photo:scrollbar-none in-data-photo:bg-transparent xl:in-data-photo:mx-auto xl:in-data-photo:w-full xl:in-data-photo:max-w-[max(560px,calc((100svh-330px)*1.86))] xl:in-data-photo:overflow-visible">
        <div role="group" aria-label="Route map" className="relative min-w-[760px] xl:in-data-photo:min-w-0" style={{ aspectRatio: `${viewBox.width} / ${viewBox.height}` }}>
          <svg aria-hidden="true" viewBox={`${viewBox.x} ${viewBox.y} ${viewBox.width} ${viewBox.height}`} className="absolute inset-0 size-full">
            {lines.map((line) => <path key={line} d={line} fill="none" pathLength={1} className="stroke-[#3d3838] in-data-photo:animate-map-draw in-data-photo:stroke-white/85 in-data-photo:motion-reduce:animate-none" strokeWidth="3.33" strokeLinecap="round" strokeLinejoin="round" />)}
          </svg>
          {stops.map((item, index) => (
            <button
              key={`${item.day}-${item.name}`}
              type="button"
              aria-pressed={index === selected}
              onClick={() => setSelected(index)}
              style={{ animationDelay: `${300 + (index / stops.length) * 1200}ms`, left: `${((item.x - viewBox.x) / viewBox.width) * 100}%`, top: `${((item.y - viewBox.y) / viewBox.height) * 100}%` }}
              className="group absolute grid size-7 -translate-1/2 place-items-center rounded-full in-data-photo:animate-map-drop in-data-photo:motion-reduce:animate-none"
            >
              {index === selected && <span className="absolute hidden size-[17px] animate-map-beacon rounded-full border-2 border-white motion-reduce:animate-none in-data-photo:block" />}
              <span
                className={cn(
                  "rounded-full border-2 border-ink transition in-data-photo:border-white",
                  item.isHighest ? "size-[23px]" : "size-[17px]",
                  index === selected ? "scale-110 bg-brand-dark ring-4 ring-brand/25 in-data-photo:ring-white/30" : "bg-[#ee313b] group-hover:scale-110",
                )}
              />
              <span
                className={cn(
                  "absolute text-xs whitespace-nowrap in-data-photo:drop-shadow-[0_1px_3px_rgb(15_23_42/0.9)] group-hover:text-brand in-data-photo:group-hover:text-white",
                  labelPosition[item.label],
                  index === selected || item.isHighest ? "font-semibold text-brand-dark in-data-photo:font-bold in-data-photo:text-white" : "text-ink in-data-photo:text-white/90",
                )}
              >
                {item.name} ({item.altitude.toLocaleString("en-US")}m)
              </span>
            </button>
          ))}
          <p aria-hidden="true" className="absolute top-[46%] right-[5%] flex items-start text-[10px] text-brand-dark in-data-photo:text-white">
            <Navigation className="size-5 fill-current" />N
          </p>
        </div>
      </div>
      <div className="min-w-0 in-data-photo:animate-map-slide in-data-photo:[animation-delay:500ms] in-data-photo:motion-reduce:animate-none">
        <StayCard key={selected} stop={stop} />
        {action && <div className="mt-5">{action}</div>}
      </div>
    </div>
  );
}
