import { CircleDashed } from "lucide-react";
import type { PackageWithDetails } from "@/types/package";
import { today } from "@/lib/formatDate";

interface PackageChecklistProps {
  item: PackageWithDetails;
  onOpen: (tab: string) => void;
}

const days = (count: number) => `${count} ${count === 1 ? "day" : "days"}`;

/** What travellers look for on a package's page. Hidden once everything is there. */
export function PackageChecklist({ item, onOpen }: PackageChecklistProps) {
  const { details, route, departures, durationDays } = item;
  const written = details?.itinerary.length ?? 0;
  const steps = [
    { label: "Photo", isDone: Boolean(item.imageUrl), tab: "basics" },
    { label: "Overview", isDone: Boolean(details?.overview), tab: "overview" },
    { label: written > 0 && written !== durationDays ? `Itinerary has ${days(written)}, the trip has ${days(durationDays)}` : "Itinerary", isDone: written === durationDays, tab: "itinerary" },
    { label: "What’s included", isDone: Boolean(details?.included.length), tab: "included" },
    { label: "Route map", isDone: Boolean(route?.stops.length), tab: "route" },
    { label: "Upcoming departures", isDone: departures.some(({ startDate }) => startDate >= today()), tab: "departures" },
  ];
  const done = steps.filter(({ isDone }) => isDone).length;
  if (done === steps.length) return null;

  return (
    <section aria-label="Still to do" className="flex flex-wrap items-center gap-x-4 gap-y-2 rounded-lg border border-gray-200 bg-white px-4 py-3">
      <div className="flex items-center gap-3">
        <span aria-hidden="true" className="h-1.5 w-24 overflow-hidden rounded-full bg-gray-200">
          <span className="block h-full rounded-full bg-indigo-600 transition-[width] duration-300" style={{ width: `${(done / steps.length) * 100}%` }} />
        </span>
        <p className="text-sm font-medium text-gray-900">{done} of {steps.length} parts ready</p>
      </div>
      <ul className="flex flex-wrap gap-2">
        {steps.filter(({ isDone }) => !isDone).map(({ label, tab }) => (
          <li key={label}>
            <button type="button" onClick={() => onOpen(tab)} className="inline-flex items-center gap-1.5 rounded-full border border-gray-300 px-3 py-1 text-xs text-gray-700 transition-colors hover:border-indigo-400 hover:text-indigo-700">
              <CircleDashed aria-hidden="true" className="h-3.5 w-3.5" /> {label}
              <span className="sr-only">(missing)</span>
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}
