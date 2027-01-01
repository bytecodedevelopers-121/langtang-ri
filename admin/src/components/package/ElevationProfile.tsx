import { cn } from "@/utils";

const WIDTH = 600;
const HEIGHT = 72;

interface ElevationProfileProps {
  /** Altitudes may still be missing (NaN) while they are typed. */
  stops: { name: string; altitude: number }[];
  selected: number;
  onSelect: (index: number) => void;
}

/** The altitude of every stop, side by side. */
export function ElevationProfile({ stops, selected, onSelect }: ElevationProfileProps) {
  const altitudes = stops.map(({ altitude }) => (Number.isFinite(altitude) ? altitude : 0));
  if (stops.length < 2) return null;
  const highest = Math.max(...altitudes, 1);
  const lowest = Math.min(...altitudes);
  // Never quite flat, so that the lowest stop can still be seen.
  const y = (altitude: number) => HEIGHT - 8 - ((altitude - lowest) / Math.max(highest - lowest, 1)) * (HEIGHT - 16);
  const x = (index: number) => ((index + 0.5) / stops.length) * WIDTH;
  const line = altitudes.map((altitude, index) => `${x(index)},${y(altitude)}`).join(" ");

  return (
    <figure className="rounded-lg border border-gray-200 p-3">
      <figcaption className="flex justify-between text-xs text-gray-500">
        <span className="font-medium text-gray-700">Elevation</span>
        <span>{lowest.toLocaleString("en-US")}m – {highest.toLocaleString("en-US")}m</span>
      </figcaption>
      <div className="relative mt-2">
        <svg aria-hidden="true" viewBox={`0 0 ${WIDTH} ${HEIGHT}`} preserveAspectRatio="none" className="h-18 w-full">
          <polygon points={`${x(0)},${HEIGHT} ${line} ${x(stops.length - 1)},${HEIGHT}`} className="fill-indigo-100" />
          <polyline points={line} fill="none" vectorEffect="non-scaling-stroke" strokeWidth="2" className="stroke-indigo-600" />
        </svg>
        <div className="absolute inset-0 flex">
          {stops.map(({ name }, index) => (
            <button
              key={index}
              type="button"
              tabIndex={-1}
              aria-hidden="true"
              title={`${name || `Stop ${index + 1}`}: ${altitudes[index]!.toLocaleString("en-US")}m`}
              onClick={() => onSelect(index)}
              className={cn("flex-1 rounded transition-colors", index === selected ? "bg-indigo-600/10" : "hover:bg-gray-900/5")}
            />
          ))}
        </div>
      </div>
    </figure>
  );
}
