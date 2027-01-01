import { CircleCheck } from "lucide-react";
import type { ReactNode } from "react";
import { RichText, RichTextItem } from "@/components/ui/RichText";
import type { GroupRate } from "@/features/bookings/lib/quote";
import { packageSections } from "@/features/packages/lib/package-sections";
import type { PackageDetails } from "@/features/packages/types/package-details.types";
import type { TravelPackage } from "@/features/packages/types/package.types";
import { DatesAndPrices } from "./DatesAndPrices";
import { AtAGlance } from "./AtAGlance";
import { IncludedLists } from "./IncludedLists";
import { Itinerary } from "./Itinerary";
import { KnowBefore } from "./KnowBefore";
import { OptionalExtras } from "./OptionalExtras";
import { PackageFaqs } from "./PackageFaqs";
import { PackingList } from "./PackingList";
import { TripMaps } from "./TripMaps";
import { UsefulInformation } from "./UsefulInformation";

interface PackageBodyProps {
  item: TravelPackage;
  details: PackageDetails;
  /** The size of group that pays the least. */
  groupOffer?: GroupRate;
  /** Shown after the costs and dates. */
  afterPrices?: ReactNode;
  beforeFaqs?: ReactNode;
  children?: ReactNode;
}

/** The page's main column. Sections with nothing in them are left out. The children come last. */
export function PackageBody({ item, details, groupOffer, afterPrices, beforeFaqs, children }: PackageBodyProps) {
  const { headline, overview, highlights, itinerary, glance, included, excluded, departures, tripMaps, information, knowBefore, packing, faqs } = details;
  const shown = new Set(packageSections(details).map(({ id }) => id));

  return (
    <div className="min-w-0 space-y-10 divide-y divide-line [&>*:not(:last-child)]:pb-10">
      {shown.has("overview") && (
        <section id="overview" className="lg:scroll-mt-3">
          <h2 className="font-display text-[32px] leading-tight text-ink">{headline || "Overview"}</h2>
          <RichText html={overview} className="mt-6 leading-[26px] tracking-[0.025em]" />
          {highlights.length > 0 && (
            <div className="mt-8 rounded-xl border border-brand-dark bg-surface p-6">
              <h3 className="font-display text-xl font-light text-ink">Trip Highlights</h3>
              <ul className="mt-3 grid gap-x-10 gap-y-4 text-sm leading-6 sm:grid-cols-2">
                {highlights.map((highlight) => (
                  <li key={highlight} className="flex gap-2.5"><CircleCheck aria-hidden="true" className="mt-1 size-4 shrink-0 text-brand" /><RichTextItem html={highlight} /></li>
                ))}
              </ul>
            </div>
          )}
        </section>
      )}
      {shown.has("itinerary") && <Itinerary intro={details.itineraryIntro} days={itinerary} />}
      {shown.has("at-a-glance") && <AtAGlance days={glance} />}
      {shown.has("trip-map") && <TripMaps maps={tripMaps} tripName={item.name} />}
      {shown.has("cost") && <IncludedLists included={included} excluded={excluded} />}
      {details.extras.length > 0 && <OptionalExtras extras={details.extras} />}
      {shown.has("dates") && <DatesAndPrices slug={item.slug} days={item.days} intro={details.departuresIntro} departures={departures} groupOffer={groupOffer} />}
      {afterPrices}
      {shown.has("useful-info") && <UsefulInformation topics={information} />}
      {shown.has("know-before") && <KnowBefore topics={knowBefore} />}
      {shown.has("packing") && <PackingList {...packing} />}
      {beforeFaqs}
      {shown.has("faqs") && <PackageFaqs groups={faqs} />}
      {children}
    </div>
  );
}
