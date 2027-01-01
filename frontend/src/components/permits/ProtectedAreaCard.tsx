import type { ProtectedArea } from "@/features/site-pages/types/permits.types";
import { parseLabelledLines } from "@/lib/content/labelled-lines";
import { cn } from "@/lib/utils";

export function ProtectedAreaCard({ area }: { area: ProtectedArea }) {
  const needsGuide = area.guide === "required";

  return (
    <li className="flex flex-col rounded-[20px] border border-line bg-white p-5 sm:px-8 sm:py-6">
      <div className="flex items-start justify-between gap-4">
        <p className="leading-[26px] text-muted">{area.location}</p>
        <span className={cn("shrink-0 rounded-full px-2.5 py-1 text-xs", needsGuide ? "bg-[#ffedd5] text-[#9a4a06]" : "bg-[#dcfce7] text-[#166534]")}>
          {needsGuide ? "Guide Required" : "Open Solo"}
        </span>
      </div>
      <h3 className="mt-2 font-serif text-2xl leading-tight font-semibold text-ink">{area.name}</h3>
      <p className="mt-3 mb-5 leading-[26px]">{area.description}</p>
      {/* Lines up with the box in the card beside it. */}
      <div className="mt-auto rounded-[10px] border border-brand-dark bg-[#fbf7f6] px-4 py-4">
        <h4 className="text-sm text-brand">Required Permits</h4>
        <dl className="mt-2 divide-y divide-line">
          {parseLabelledLines(area.permits).map(({ label, text }, index) => (
            <div key={index} className="flex flex-wrap items-baseline justify-between gap-x-4 py-2">
              <dt className="text-sm text-ink">{label}</dt>
              <dd className="text-xs leading-5">{text}</dd>
            </div>
          ))}
        </dl>
      </div>
      <div className="mt-5 space-y-4 border-t border-line pt-5 text-sm leading-6 lg:min-h-[125px]">
        <p><strong className="font-medium text-ink">Best Seasons:</strong> {area.bestSeasons}</p>
        {area.heritageSites && <p><strong className="font-medium text-ink">Heritage Sites:</strong> {area.heritageSites}</p>}
      </div>
    </li>
  );
}
