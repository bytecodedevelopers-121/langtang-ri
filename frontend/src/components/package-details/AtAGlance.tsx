import type { GlanceDay } from "@/features/packages/types/package-details.types";
import { AltitudeChart } from "./AltitudeChart";

const metres = (altitude: number | null) => (altitude === null ? "–" : `${altitude.toLocaleString("en-US")}m`);

/** Every day in one table, with the altitudes drawn above it. */
export function AtAGlance({ days }: { days: GlanceDay[] }) {
  return (
    <section id="at-a-glance" className="lg:scroll-mt-3">
      <h2 className="font-display text-[32px] leading-tight text-ink">Trek at a Glance</h2>
      <AltitudeChart days={days} />
      <div tabIndex={0} role="group" aria-label="Table of days" className="mt-6 overflow-x-auto rounded-xl border border-line">
        <table className="w-full min-w-[640px] text-left text-sm print:min-w-0">
          <thead className="bg-surface text-ink">
            <tr>
              {["Day", "Route", "Distance", "Time", "Highest point", "Night at"].map((name) => <th key={name} scope="col" className="px-4 py-3 font-bold">{name}</th>)}
            </tr>
          </thead>
          <tbody className="divide-y divide-line border-t border-line">
            {days.map(({ day, route, distance, duration, maxAltitude, sleepAltitude }) => (
              <tr key={day} className="align-top">
                <th scope="row" className="px-4 py-3 font-normal text-brand">{day}</th>
                <td className="px-4 py-3 text-ink">{route}</td>
                <td className="px-4 py-3">{distance || "–"}</td>
                <td className="px-4 py-3">{duration || "–"}</td>
                <td className="px-4 py-3 tabular-nums">{metres(maxAltitude)}</td>
                <td className="px-4 py-3 tabular-nums">{metres(sleepAltitude)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="mt-3 text-sm text-muted">Distances, times and altitudes are approximate.</p>
    </section>
  );
}
