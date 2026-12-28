import { CircleCheck } from "lucide-react";
import Image from "next/image";
import type { PackageDetails } from "@/features/packages/types/package-details.types";
import type { TravelPackage } from "@/features/packages/types/package.types";
import { DatesAndPrices } from "./DatesAndPrices";
import { IncludedLists } from "./IncludedLists";
import { Itinerary } from "./Itinerary";
import { UsefulInformation } from "./UsefulInformation";

/** The page's main column. Sections with nothing in them are left out. */
export function PackageBody({ item, details }: { item: TravelPackage; details: PackageDetails }) {
  const { headline, overview, highlights, itinerary, included, excluded, departures, mapImage, information } = details;

  return (
    <div className="min-w-0 space-y-10 divide-y divide-line [&>*:not(:last-child)]:pb-10">
      {(headline || overview || highlights.length > 0) && (
        <section>
          <h2 className="font-display text-[32px] leading-tight text-ink">{headline || "Overview"}</h2>
          {overview && <p className="mt-6 leading-[26px] tracking-[0.025em] whitespace-pre-line">{overview}</p>}
          {highlights.length > 0 && (
            <div className="mt-8 rounded-xl border border-brand-dark bg-surface p-6">
              <h3 className="font-display text-xl font-light text-ink">Trip Highlights</h3>
              <ul className="mt-3 grid gap-x-10 gap-y-4 text-sm leading-6 sm:grid-cols-2">
                {highlights.map((highlight) => (
                  <li key={highlight} className="flex gap-2.5"><CircleCheck aria-hidden="true" className="mt-1 size-4 shrink-0 text-brand" />{highlight}</li>
                ))}
              </ul>
            </div>
          )}
        </section>
      )}
      {itinerary.length > 0 && <Itinerary intro={details.itineraryIntro} days={itinerary} />}
      {(included.length > 0 || excluded.length > 0) && <IncludedLists included={included} excluded={excluded} />}
      {departures.length > 0 && <DatesAndPrices slug={item.slug} days={item.days} intro={details.departuresIntro} departures={departures} />}
      {mapImage && (
        <section>
          <h2 className="font-display text-[32px] leading-tight text-ink">Trip Map</h2>
          <div className="relative mt-6 aspect-[866/720] overflow-hidden rounded-[20px] bg-line">
            <Image src={mapImage} alt={`Map of ${item.name}`} fill sizes="(min-width: 1024px) 866px, 100vw" className="object-cover" />
          </div>
        </section>
      )}
      {information.length > 0 && <UsefulInformation topics={information} />}
    </div>
  );
}
