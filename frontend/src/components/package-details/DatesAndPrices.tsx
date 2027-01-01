import Link from "next/link";
import { SeatsLeft } from "@/components/booking/SeatsLeft";
import { ButtonLink } from "@/components/ui/Button";
import { RichText } from "@/components/ui/RichText";
import { routes } from "@/config/routes";
import type { GroupRate } from "@/features/bookings/lib/quote";
import type { PackageDeparture } from "@/features/packages/types/package-details.types";
import { formatDateRange, formatUsd, formatWeekday } from "@/lib/format";

interface DatesAndPricesProps {
  slug: string;
  days: number;
  intro: string;
  departures: PackageDeparture[];
  /** The size of group that pays the least. The booking card has the price for every size. */
  groupOffer?: GroupRate;
}

export function DatesAndPrices({ slug, days, intro, departures, groupOffer }: DatesAndPricesProps) {
  // Group prices don't apply to a departure with its own price.
  const ownPrices = departures.filter(({ hasOwnPrice }) => hasOwnPrice).length;
  const hasGroupPrices = ownPrices < departures.length;

  return (
    <section id="dates" className="lg:scroll-mt-3">
      <h2 className="font-display text-[32px] leading-tight text-ink">Dates &amp; prices</h2>
      <RichText html={intro} className="mt-6 leading-[26px] tracking-[0.025em]" />
      <ul className="mt-8 divide-y divide-[#e4d9d5] rounded-xl border border-[#e4d9d5]">
        {departures.map(({ startDate, endDate, price, spotsLeft }) => {
          const range = formatDateRange(startDate, endDate);
          const isOpen = spotsLeft > 0;
          return (
            <li key={startDate} className="flex flex-wrap items-center gap-x-6 gap-y-3 p-4">
              <div className="grow">
                <h3 className="text-lg font-bold text-ink">{range}</h3>
                <p className="mt-1.5 text-sm text-muted">{formatWeekday(startDate)} to {formatWeekday(endDate)} · {days} {days === 1 ? "Day" : "Days"}</p>
              </div>
              <SeatsLeft count={spotsLeft} />
              <p className="font-display text-xl font-light text-ink">{formatUsd(price)}</p>
              {isOpen ? (
                <ButtonLink href={routes.book(slug, { departure: startDate })} aria-label={`Book Now: ${range}`} className="w-[130px] print:hidden">Book Now</ButtonLink>
              ) : (
                <span className="hidden w-[130px] sm:block print:hidden" />
              )}
            </li>
          );
        })}
      </ul>
      <p className="mt-5 text-sm print:hidden">
        Need a different date? <Link href={routes.book(slug, { isPrivate: true })} prefetch={false} className="font-bold text-brand hover:underline">Book a private trip</Link> on the day you choose.
      </p>
      {groupOffer && hasGroupPrices && (
        <p className="mt-3 text-sm">
          <strong className="text-ink">Travelling as a group?</strong> From {formatUsd(groupOffer.rate)} per person for {groupOffer.size}{ownPrices > 0 && " on private trips and some departures"}.{" "}
          {/* On a wide screen the card is already beside this. */}
          <a href="#book" className="font-bold whitespace-nowrap text-brand hover:underline lg:hidden print:hidden">See group prices</a>
        </p>
      )}
    </section>
  );
}
