import { useRef, type KeyboardEvent, type MouseEvent, type PointerEvent } from "react";
import { MAP_SIZE, mapToGps, projectToMap } from "@/lib/nepalMap/map-projection";
import { MAP_VIEW_BOX, mapRegions, otherDistricts } from "@/lib/nepalMap/map-regions";
import { isOnMap } from "@/lib/nepalMap/regionAt";
import type { Coordinates } from "@/lib/nepalMap/coordinates";
import { cn } from "@/utils";

const ARROW_KEYS: Record<string, [number, number]> = { ArrowLeft: [-2, 0], ArrowRight: [2, 0], ArrowUp: [0, -2], ArrowDown: [0, 2] };

interface NepalMapPickerProps {
  pin: Coordinates | null;
  /** Slug of the chosen region. */
  region: string;
  onPlace: (pin: Coordinates) => void;
}

/** Click the map to place the pin, then drag it or use the arrow keys. It can't leave Nepal. */
export function NepalMapPicker({ pin, region, onPlace }: NepalMapPickerProps) {
  const map = useRef<HTMLDivElement>(null);
  const position = pin && projectToMap(pin.latitude, pin.longitude);

  const place = (point: { x: number; y: number }) => isOnMap(point) && onPlace(mapToGps(point));
  const placeAtPointer = (event: MouseEvent) => {
    const box = map.current?.getBoundingClientRect();
    if (!box) return;
    place({
      x: MAP_SIZE.x + ((event.clientX - box.left) / box.width) * MAP_SIZE.width,
      y: MAP_SIZE.y + ((event.clientY - box.top) / box.height) * MAP_SIZE.height,
    });
  };
  const drag = (event: PointerEvent) => event.currentTarget.hasPointerCapture(event.pointerId) && placeAtPointer(event);
  const nudge = (event: KeyboardEvent) => {
    const step = ARROW_KEYS[event.key];
    if (!step || !position) return;
    event.preventDefault();
    place({ x: position.x + step[0], y: position.y + step[1] });
  };

  return (
    <div className="overflow-x-auto rounded-lg border border-gray-200 bg-gray-50 p-3">
      {/* The keyboard works on the pin itself, and the coordinates can be typed. */}
      <div ref={map} data-testid="nepal-map" onClick={placeAtPointer} className="relative min-w-[560px] cursor-crosshair">
        <svg aria-hidden="true" viewBox={MAP_VIEW_BOX} className="block h-auto w-full select-none">
          {otherDistricts.map(({ name, path }) => (
            <path key={name} d={path} strokeLinejoin="round" className="fill-gray-100 stroke-gray-300 stroke-[0.75]" />
          ))}
          {mapRegions.map(({ slug, path }) => (
            <path
              key={slug}
              d={path}
              strokeLinejoin="round"
              className={cn("stroke-white stroke-[1.5] transition-colors", slug === region ? "fill-indigo-500" : "fill-gray-300 hover:fill-gray-400")}
            />
          ))}
          {mapRegions.map(({ slug, title: { lines, x, y } }) => (
            <text key={slug} y={y} textAnchor="middle" className={cn("pointer-events-none text-[12px] font-medium", slug === region ? "fill-white" : "fill-gray-700")}>
              {lines.map((line, index) => (
                <tspan key={line} x={x} dy={index === 0 ? 0 : 14}>
                  {line}
                </tspan>
              ))}
            </text>
          ))}
        </svg>
        {position && (
          <button
            type="button"
            aria-label="Pin. Use the arrow keys to move it."
            onClick={(event) => event.stopPropagation()}
            onPointerDown={(event) => event.currentTarget.setPointerCapture(event.pointerId)}
            onPointerMove={drag}
            onKeyDown={nudge}
            style={{ left: `${((position.x - MAP_SIZE.x) / MAP_SIZE.width) * 100}%`, top: `${((position.y - MAP_SIZE.y) / MAP_SIZE.height) * 100}%` }}
            className="absolute size-5 -translate-1/2 cursor-grab touch-none rounded-full border-[3px] border-white bg-red-600 shadow-md ring-1 ring-gray-900/40 active:cursor-grabbing"
          />
        )}
      </div>
    </div>
  );
}
