import { BadgeCheck, BedDouble, Bus, Clock, Compass, FileCheck, Footprints, Languages, MountainSnow, Route, Sun, Users, Utensils, type LucideIcon } from "lucide-react";
import type { PackageDetails } from "@/features/packages/types/package-details.types";
import type { TravelPackage } from "@/features/packages/types/package.types";

export function PackageFacts({ item, details }: { item: TravelPackage; details: PackageDetails | null }) {
  const facts: [LucideIcon, string, string][] = [
    [Clock, "Duration", `${item.days} ${item.days === 1 ? "Day" : "Days"}`],
    [MountainSnow, "Max. Altitude", details?.maxAltitude ? `${details.maxAltitude.toLocaleString("en-US")}m` : ""],
    [Footprints, "Trip Grade", details?.grade ?? ""],
    [Route, "Starts/Ends", details?.startsAndEnds ?? ""],
    [Users, "Group Size", details?.groupSize ?? ""],
    [Sun, "Best Season", item.seasons.join(", ")],
    [BedDouble, "Accommodation", details?.facts.accommodation ?? ""],
    [Utensils, "Meals", details?.facts.meals ?? ""],
    [Bus, "Transport", details?.facts.transport ?? ""],
    [Compass, "Guide", details?.facts.guide ?? ""],
    [FileCheck, "Permits", details?.facts.permits ?? ""],
    [Languages, "Language", details?.facts.language ?? ""],
    ...(details?.moreFacts ?? []).map(({ label, value }): [LucideIcon, string, string] => [BadgeCheck, label, value]),
  ];

  return (
    <dl className="grid gap-x-6 gap-y-7 rounded-[20px] border border-line bg-surface px-6 py-9 sm:grid-cols-2 lg:grid-cols-3 lg:pr-10 lg:pl-[16%]">
      {facts.filter(([, , value]) => value).map(([Icon, label, value], index) => (
        // Staff can use the same name twice.
        <div key={`${index}-${label}`} className="relative min-w-0 pl-[30px]">
          <dt className="text-ink"><Icon aria-hidden="true" strokeWidth={1.25} className="absolute top-0.5 left-0 size-5 text-brand" />{label}</dt>
          <dd className="mt-1 text-lg font-bold break-words text-ink">{value}</dd>
        </div>
      ))}
    </dl>
  );
}
