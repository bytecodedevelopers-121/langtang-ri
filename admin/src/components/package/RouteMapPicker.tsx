import { useRef, type KeyboardEvent, type MouseEvent, type PointerEvent } from "react";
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

/** Click the map to place the selected stop. Any stop can be dragged, or moved with the arrow keys. */
export function RouteMapPicker({ stops, returnsToStart, selected, onSelect, onPlace }: RouteMapPickerProps) {
  const map = useRef<HTMLDivElement>(null);
  const placeAtPointer = (index: number, event: MouseEvent) => {
    const box = map.current?.getBoundingClientRect();
    if (!box || !stops[index]) return;
    onPlace(index, toPercent(((event.clientX - box.left) / box.width) * 100), toPercent(((event.clientY - box.top) / box.height) * 100));
  };
  const drag = (event: PointerEvent, index: number) => {
    // A click alone must not move it.
    if (event.currentTarget.hasPointerCapture(event.pointerId) && (event.movementX !== 0 || event.movementY !== 0)) placeAtPointer(index, event);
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
      <div data-testid="route-map" ref={map} onClick={(event) => placeAtPointer(selected, event)} className="relative min-w-[520px] cursor-crosshair bg-red-50 bg-[radial-gradient(var(--color-red-200)_1px,transparent_1px)] bg-size-[24px_24px]" style={{ aspectRatio: `${WIDTH} / ${HEIGHT}` }}>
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
            onPointerDown={(event) => {
              event.currentTarget.setPointerCapture(event.pointerId);
              onSelect(index);
            }}
            onPointerMove={(event) => drag(event, index)}
            onKeyDown={(event) => nudge(event, index)}
            style={{ left: `${stop.x}%`, top: `${stop.y}%` }}
            className={cn(
              "absolute size-6 -translate-1/2 cursor-grab touch-none rounded-full border-2 border-white text-[11px] font-bold text-white shadow-md transition-shadow active:cursor-grabbing",
              index === selected ? "z-1 bg-indigo-600 ring-4 ring-indigo-500/30" : index === 0 ? "bg-green-600" : "bg-gray-800 hover:ring-4 hover:ring-gray-800/15",
            )}
          >
            {index + 1}
            <span className={cn("absolute text-xs font-medium whitespace-nowrap", index === selected ? "text-indigo-700" : "text-gray-900", LABEL_CLASS[stop.label])}>{stop.name || `Stop ${index + 1}`}</span>
          </button>
        ))}
        {stops.length === 0 && <p className="absolute inset-0 grid place-items-center text-sm text-gray-500">Add a stop to start the map.</p>}
      </div>
    </div>
  );
}
