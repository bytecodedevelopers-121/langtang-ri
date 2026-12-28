import type { KeyboardEvent, MouseEvent } from "react";
import { smoothPath } from "@/lib/smoothPath";
import type { StopLabel } from "@/types/package";
import { cn } from "@/utils";

// The size of the map on the website, so the line looks the same here.
const WIDTH = 872;
const HEIGHT = 468;

const LABEL_CLASS: Record<StopLabel, string> = {
  above: "right-full bottom-full origin-bottom-right rotate-40",
  below: "top-full left-full origin-top-left rotate-40",
  right: "top-1/2 left-full ml-1 -translate-y-1/2",
};

const ARROW_KEYS: Record<string, [number, number]> = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] };

const toPercent = (value: number) => Math.round(Math.min(100, Math.max(0, value)) * 10) / 10;

interface RouteMapPickerProps {
  stops: { name: string; x: number; y: number; label: StopLabel }[];
  returnsToStart: boolean;
  selected: number;
  onSelect: (index: number) => void;
  onPlace: (index: number, x: number, y: number) => void;
}

/** Click the map to place the selected stop, or move it with the arrow keys. */
export function RouteMapPicker({ stops, returnsToStart, selected, onSelect, onPlace }: RouteMapPickerProps) {
  const place = (event: MouseEvent<HTMLDivElement>) => {
    if (!stops[selected]) return;
    const box = event.currentTarget.getBoundingClientRect();
    onPlace(selected, toPercent(((event.clientX - box.left) / box.width) * 100), toPercent(((event.clientY - box.top) / box.height) * 100));
  };

  const nudge = (event: KeyboardEvent, index: number) => {
    const step = ARROW_KEYS[event.key];
    const stop = stops[index];
    if (!step || !stop) return;
    event.preventDefault();
    onSelect(index);
    onPlace(index, toPercent(stop.x + step[0]), toPercent(stop.y + step[1]));
  };

  return (
    <div className="overflow-x-auto rounded-lg border border-gray-200">
      {/* The keyboard works on the stops themselves. */}
      <div data-testid="route-map" onClick={place} className="relative min-w-[600px] cursor-crosshair bg-red-50" style={{ aspectRatio: `${WIDTH} / ${HEIGHT}` }}>
        <svg aria-hidden="true" viewBox={`0 0 ${WIDTH} ${HEIGHT}`} className="absolute inset-0 size-full">
          <path
            d={smoothPath(stops.map(({ x, y }) => ({ x: (x / 100) * WIDTH, y: (y / 100) * HEIGHT })), returnsToStart)}
            fill="none"
            stroke="#3d3838"
            strokeWidth="3.33"
            strokeLinecap="round"
          />
        </svg>
        {stops.map((stop, index) => (
          <button
            key={index}
            type="button"
            aria-label={`Stop ${index + 1}: ${stop.name || "no name yet"}`}
            aria-pressed={index === selected}
            onClick={(event) => {
              event.stopPropagation();
              onSelect(index);
            }}
            onKeyDown={(event) => nudge(event, index)}
            style={{ left: `${stop.x}%`, top: `${stop.y}%` }}
            className={cn(
              "absolute size-5 -translate-1/2 rounded-full border-2 border-gray-900",
              index === selected ? "bg-indigo-600 ring-4 ring-indigo-500/30" : "bg-red-500",
            )}
          >
            <span className={cn("absolute text-xs whitespace-nowrap text-gray-900", LABEL_CLASS[stop.label])}>{stop.name || `Stop ${index + 1}`}</span>
          </button>
        ))}
        {stops.length === 0 && <p className="absolute inset-0 grid place-items-center text-sm text-gray-500">Add a stop below to start the map.</p>}
      </div>
    </div>
  );
}
