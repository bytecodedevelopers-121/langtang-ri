"use client";

import { useId, useState } from "react";
import { SeatsLeft } from "@/components/booking/SeatsLeft";
import { TravelerStepper } from "@/components/booking/TravelerStepper";
import { SelectInput, TextInput } from "@/components/forms/fields";
import { ButtonLink } from "@/components/ui/Button";
import { routes } from "@/config/routes";
import { groupPricesOn, groupRate, groupRates, priceOn } from "@/features/bookings/lib/quote";
import { useTomorrow } from "@/features/bookings/lib/use-tomorrow";
import type { BookingOptions } from "@/features/bookings/types/booking.types";
import type { GroupPrice, PackageDeparture } from "@/features/packages/types/package-details.types";
import type { TravelPackage } from "@/features/packages/types/package.types";
import { formatDate, formatUsd } from "@/lib/format";
import { cn } from "@/lib/utils";

interface BookingCardProps {
  item: TravelPackage;
  departures: PackageDeparture[];
  groupPrices: GroupPrice[];
  options: BookingOptions;
}

/** Choose a group departure or a private trip, see what it costs, and take that to the booking page. */
export function BookingCard({ item, departures, groupPrices: allGroupPrices, options }: BookingCardProps) {
  const id = useId();
  const earliest = useTomorrow();
  const open = departures.filter(({ spotsLeft }) => spotsLeft > 0);
  const [isPrivate, setIsPrivate] = useState(open.length === 0);
  const [departureDate, setDepartureDate] = useState(open[0]?.startDate ?? "");
  const [privateDate, setPrivateDate] = useState("");
  const [wanted, setTravelers] = useState(2);

  const departure = isPrivate ? undefined : (open.find(({ startDate }) => startDate === departureDate) ?? open[0]);
  const max = Math.min(options.maxTravelers, departure?.spotsLeft ?? options.maxTravelers);
  const travelers = Math.min(wanted, max);
  const pricedDates = departure ? [departure] : [];
  const price = priceOn(departure?.startDate ?? "", item.price, pricedDates);
  const groupPrices = groupPricesOn(departure?.startDate ?? "", allGroupPrices, pricedDates);
  const rate = groupRate(price, travelers, groupPrices);
  const rates = groupRates(price, options, groupPrices);

  // Of the kind of trip and the date chosen here. The rest of the page shows the lowest of them all.
  const from = rates.length > 0 ? Math.min(...rates.map((row) => row.rate)) : price;
  const usual = groupPrices.find(({ offerPrice }) => offerPrice === from)?.price;
  const href = departure ? routes.book(item.slug, { departure: departure.startDate, travelers }) : routes.book(item.slug, { isPrivate: true, date: privateDate, travelers });

  const choose = (value: boolean) => {
    setIsPrivate(value);
    // The dates are beside the card on a wide screen. On a phone they are far below it, and going there would hide the card.
    if (!value && window.matchMedia("(min-width: 64rem)").matches) document.getElementById("dates")?.scrollIntoView();
  };

  return (
    <div id="book" className="scroll-mt-28 rounded-[20px] border border-brand bg-[#fff9f9] p-5 shadow-card lg:py-4">
      <div className="flex flex-wrap items-start justify-between gap-3 border-b border-line pb-5 lg:pb-3">
        <div>
          <p className="text-sm text-muted">{rates.length > 1 ? "Starts From" : "Price per Person"}</p>
          <p className="mt-1 font-serif text-[34px] leading-none font-semibold text-brand">
            {formatUsd(from)}
            {usual !== undefined && <s className="ml-2 font-sans text-sm font-normal text-amber"><span className="sr-only">Usually </span>{formatUsd(usual)}</s>}
          </p>
        </div>
        {rates.length > 1 && <p className="rounded-lg bg-[#effdf5] px-2.5 py-1.5 text-xs whitespace-nowrap text-[#25682a]">Group Discount</p>}
      </div>

      <div role="group" aria-label="How would you like to travel?" className="mt-4 grid grid-cols-2 gap-1 rounded-full lg:mt-3 border border-line bg-white p-1">
        {([["Group departure", false], ["Private trip", true]] as const).map(([label, value]) => (
          <button
            key={label}
            type="button"
            aria-pressed={isPrivate === value}
            disabled={!value && open.length === 0}
            onClick={() => choose(value)}
            className={cn("h-10 min-w-0 rounded-full lg:h-9 px-1 text-[13px] font-bold whitespace-nowrap transition-colors disabled:cursor-not-allowed disabled:opacity-40", isPrivate === value ? "bg-brand text-white" : "text-ink hover:bg-blush")}
          >
            {label}
          </button>
        ))}
      </div>

      {rates.length > 1 && (
        <div className="mt-4 lg:mt-3">
          <p id={`${id}-sizes`} className="text-[13px] text-body">Price per person by group size</p>
          <ul aria-labelledby={`${id}-sizes`} className={cn("mt-2 grid grid-cols-2 gap-1.5 lg:mt-1.5", (rates.length === 3 || rates.length > 4) && "xl:grid-cols-3")}>
            {rates.map((row) => {
              const isCurrent = travelers >= row.from && travelers <= row.to;
              return (
                <li key={row.size}>
                  <button
                    type="button"
                    aria-pressed={isCurrent}
                    disabled={row.from > max}
                    onClick={() => setTravelers(row.from)}
                    className={cn("w-full rounded-[10px] border px-2.5 py-2 text-left whitespace-nowrap lg:py-1 xl:px-2 transition-colors disabled:cursor-not-allowed disabled:opacity-45", isCurrent ? "border-brand bg-white ring-1 ring-brand" : "border-line bg-surface enabled:hover:border-muted")}
                  >
                    <span className={cn("block text-xs", isCurrent ? "text-brand" : "text-muted")}>{row.size}</span>
                    <strong className="block text-[15px] text-ink lg:leading-5 xl:text-sm">{formatUsd(row.rate)}</strong>
                  </button>
                </li>
              );
            })}
          </ul>
        </div>
      )}

      <div className="mt-4 flex flex-wrap gap-x-2 gap-y-3 lg:mt-3">
        <div className="min-w-0 grow basis-[142px]">
          <label htmlFor={`${id}-date`} className="mb-2 block text-[13px] lg:mb-1.5 text-ink">{departure ? "Departure Date" : "Trip Start Date"}</label>
          {departure ? (
            <SelectInput id={`${id}-date`} value={departure.startDate} onChange={(event) => setDepartureDate(event.target.value)} className="text-sm">
              {departures.map(({ startDate, spotsLeft }) => (
                <option key={startDate} value={startDate} disabled={spotsLeft === 0}>{formatDate(startDate)}{spotsLeft === 0 ? " (sold out)" : ""}</option>
              ))}
            </SelectInput>
          ) : (
            <TextInput id={`${id}-date`} type="date" min={earliest} value={privateDate} onChange={(event) => setPrivateDate(event.target.value)} className="min-w-0 text-sm" />
          )}
        </div>
        <div className="min-w-0 grow basis-[118px]">
          <p id={`${id}-travelers`} className="mb-2 text-[13px] text-ink lg:mb-1.5">Travelers</p>
          <TravelerStepper labelledBy={`${id}-travelers`} value={travelers} max={max} onChange={setTravelers} className="px-1.5"><strong className="text-base text-ink">{travelers}</strong></TravelerStepper>
        </div>
      </div>
      <div className="mt-3 flex min-h-6 flex-wrap lg:mt-2 items-center justify-between gap-3 text-xs">
        {departure ? (
          <>
            <SeatsLeft count={departure.spotsLeft} />
            <a href="#dates" className="text-brand hover:underline">See all departures</a>
          </>
        ) : (
          <p className="text-muted">Just your party, on the date you choose.</p>
        )}
      </div>

      <div className="mt-4 flex flex-wrap items-baseline justify-between gap-x-3 border-t border-line pt-4 lg:mt-3 lg:pt-2.5">
        <p className="text-ink">Estimated Total<span className="block text-xs text-muted">{travelers} × {formatUsd(rate)}</span></p>
        <p role="status" className="font-serif text-2xl font-bold text-brand">{formatUsd(rate * travelers)}</p>
      </div>
      {/* Side by side on a laptop's low screen, so that the whole card fits. */}
      <div className="mt-4 grid gap-2.5 lg:mt-3 xl:[@media(max-height:760px)]:grid-cols-2">
        <ButtonLink href={href} arrow className="h-[54px]! w-full px-3! lg:h-12!">Book Now</ButtonLink>
        <ButtonLink href={routes.contact} variant="outline" className="h-[54px]! w-full px-3! lg:h-12!">Send an inquiry</ButtonLink>
      </div>
    </div>
  );
}
