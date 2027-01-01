import type { GlanceDay } from "@/features/packages/types/package-details.types";
import { altitudeScale } from "@/features/packages/lib/altitude-scale";
import { cn } from "@/lib/utils";

const metres = (altitude: number) => `${altitude.toLocaleString("en-US")}m`;

/** The highest point of each day. The table below it says the same in words, so screen readers get only a summary. */
export function AltitudeChart({ days }: { days: GlanceDay[] }) {
  const points = days.flatMap(({ maxAltitude, ...day }) => (maxAltitude === null ? [] : [{ ...day, maxAltitude }]));
  if (points.length < 3) return null;
  const { low, high, ticks } = altitudeScale(points.map(({ maxAltitude }) => maxAltitude));
  const x = (index: number) => ((index + 0.5) / points.length) * 100;
  const y = (altitude: number) => 100 - ((altitude - low) / (high - low)) * 100;
  const line = points.map(({ maxAltitude }, index) => `${x(index)},${y(maxAltitude)}`).join(" ");
  const top = points.reduce((best, point) => (point.maxAltitude > best.maxAltitude ? point : best));

  return (
    <figure className="mt-6 rounded-xl border border-line p-4 sm:p-6">
      <figcaption className="text-sm font-bold text-ink">Highest point of each day</figcaption>
      <div role="img" aria-label={`Altitude chart. The highest point is ${metres(top.maxAltitude)}, on day ${top.day}.`} className="relative mt-8 mb-6 ml-12 h-[180px] text-xs text-muted tabular-nums">
        {ticks.map((tick) => (
          <div key={tick} className="absolute inset-x-0 border-t border-line" style={{ top: `${y(tick)}%` }}>
            <span className="absolute right-full mr-2 -translate-y-1/2">{metres(tick)}</span>
          </div>
        ))}
        <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="absolute inset-0 size-full">
          <polygon points={`${x(0)},100 ${line} ${x(points.length - 1)},100`} className="fill-brand/10" />
          <polyline points={line} fill="none" vectorEffect="non-scaling-stroke" strokeWidth="2" strokeLinejoin="round" className="stroke-brand" />
        </svg>
        <div className="group/days absolute inset-0 flex">
          {points.map((point, index) => (
            // The whole column answers to the mouse, not just the dot.
            <div key={point.day} className="group relative flex-1">
              <span className="absolute inset-y-0 left-1/2 hidden w-px bg-line group-hover:block" />
              <span className="absolute left-1/2 size-3 -translate-1/2 rounded-full border-2 border-white bg-brand" style={{ top: `${y(point.maxAltitude)}%` }} />
              {point === top && <span className="absolute left-1/2 -translate-x-1/2 -translate-y-[calc(100%+10px)] font-bold whitespace-nowrap text-ink group-hover/days:invisible" style={{ top: `${y(point.maxAltitude)}%` }}>{metres(point.maxAltitude)}</span>}
              <span className="absolute top-full left-1/2 mt-2 -translate-x-1/2"><span className="max-sm:hidden">Day </span>{point.day}</span>
              <div
                className={cn(
                  "pointer-events-none absolute z-10 hidden w-44 -translate-y-[calc(100%+12px)] rounded-lg bg-ink px-3 py-2 text-white shadow-card group-hover:block print:hidden",
                  index < points.length / 3 ? "left-0" : index >= (points.length * 2) / 3 ? "right-0" : "left-1/2 -translate-x-1/2",
                )}
                style={{ top: `${y(point.maxAltitude)}%` }}
              >
                <p className="font-bold">Day {point.day}: {metres(point.maxAltitude)}</p>
                <p className="mt-0.5">{point.route}</p>
                {point.sleepAltitude !== null && <p className="mt-0.5">Night at {metres(point.sleepAltitude)}</p>}
              </div>
            </div>
          ))}
        </div>
      </div>
    </figure>
  );
}
