import { ButtonLink } from "@/components/ui/Button";
import { routes } from "@/config/routes";
import { priceNow } from "@/features/bookings/lib/quote";
import type { GroupPrice, PackageDeparture } from "@/features/packages/types/package-details.types";
import type { TravelPackage } from "@/features/packages/types/package.types";
import { formatUsd } from "@/lib/format";
import { GroupPricing } from "./GroupPricing";

/** Stays in view beside the page. */
export function PriceCard({ item, departures, groupPrices }: { item: TravelPackage; departures: PackageDeparture[]; groupPrices: GroupPrice[] }) {
  const lowest = Math.min(item.price, ...groupPrices.map(priceNow), ...departures.filter(({ spotsLeft }) => spotsLeft > 0).map(({ price }) => price));

  return (
    <div className="rounded-2xl border border-line bg-white p-6 shadow-card lg:sticky lg:top-[94px]">
      <p className="text-sm text-muted">From</p>
      <p className="mt-1 text-lg text-muted"><span className="mr-2 font-serif text-[32px] font-semibold text-ink">{formatUsd(lowest)}</span>/Person</p>
      {groupPrices.length > 0 ? (
        <GroupPricing slug={item.slug} prices={groupPrices} packagePrice={item.price} />
      ) : (
        <ButtonLink href={routes.book(item.slug)} arrow className="mt-5 w-full">Book Now</ButtonLink>
      )}
      {departures.length > 0 && <a href="#dates" className="mt-4 block text-center text-sm text-brand hover:underline">See dates &amp; prices</a>}
    </div>
  );
}
