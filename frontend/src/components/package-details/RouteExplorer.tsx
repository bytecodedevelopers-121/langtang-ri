"use client";

import { Navigation } from "lucide-react";
import { useState } from "react";
import type { RouteMap, RouteStop } from "@/features/packages/types/package-details.types";
import { cn } from "@/lib/utils";
import { StayCard } from "./StayCard";

const labelPosition: Record<RouteStop["label"], string> = {
  above: "right-full bottom-full origin-bottom-right rotate-40",
  below: "top-full left-full origin-top-left rotate-40",
  right: "top-1/2 left-full ml-2 -translate-y-1/2",
};

/** The route map. Choosing a stop shows where travellers sleep that night. */
export function RouteExplorer({ route }: { route: RouteMap }) {
  const { viewBox, lines, stops, startAt } = route;
  const [selected, setSelected] = useState(startAt);
  const stop = stops[selected] ?? stops[0];
  if (!stop) return null;

  return (
    <div className="grid gap-7 print:hidden lg:grid-cols-[minmax(0,872fr)_minmax(0,418fr)] lg:items-center">
      {/* Names would be too small to read if the map shrank to a phone, so it scrolls sideways instead. */}
      <div className="overflow-x-auto bg-blush">
        <div role="group" aria-label="Route map" className="relative min-w-[760px]" style={{ aspectRatio: `${viewBox.width} / ${viewBox.height}` }}>
          <svg aria-hidden="true" viewBox={`${viewBox.x} ${viewBox.y} ${viewBox.width} ${viewBox.height}`} className="absolute inset-0 size-full">
            {lines.map((line) => <path key={line} d={line} fill="none" stroke="#3d3838" strokeWidth="3.33" strokeLinecap="round" strokeLinejoin="round" />)}
          </svg>
          {stops.map((item, index) => (
            <button
              key={`${item.day}-${item.name}`}
              type="button"
              aria-pressed={index === selected}
              onClick={() => setSelected(index)}
              style={{ left: `${((item.x - viewBox.x) / viewBox.width) * 100}%`, top: `${((item.y - viewBox.y) / viewBox.height) * 100}%` }}
              className="group absolute grid size-7 -translate-1/2 place-items-center rounded-full"
            >
              <span
                className={cn(
                  "rounded-full border-2 border-ink transition",
                  item.isHighest ? "size-[23px]" : "size-[17px]",
                  index === selected ? "scale-110 bg-brand-dark ring-4 ring-brand/25" : "bg-[#ee313b] group-hover:scale-110",
                )}
              />
              <span
                className={cn(
                  "absolute text-xs whitespace-nowrap group-hover:text-brand",
                  labelPosition[item.label],
                  index === selected || item.isHighest ? "font-semibold text-brand-dark" : "text-ink",
                )}
              >
                {item.name} ({item.altitude.toLocaleString("en-US")}m)
              </span>
            </button>
          ))}
          <p aria-hidden="true" className="absolute top-[46%] right-[5%] flex items-start text-[10px] text-brand-dark">
            <Navigation className="size-5 fill-current" />N
          </p>
        </div>
      </div>
      <StayCard key={selected} stop={stop} />
    </div>
  );
}
