"use client";

import { ChevronDown } from "lucide-react";
import { useState } from "react";
import { ButtonLink } from "@/components/ui/Button";
import { routes } from "@/config/routes";
import type { Departure } from "@/features/departures/types/departure.types";
import { formatDate, formatMonth } from "@/lib/format";
import { cn } from "@/lib/utils";

const monthOf = (departure: Departure) => departure.startDate.slice(0, 7);

/** A table on wide screens; on small ones each departure becomes a card. */
export function DeparturesTable({ departures }: { departures: Departure[] }) {
  const months = [...new Set(departures.map(monthOf))].sort();
  const [month, setMonth] = useState(months[0] ?? "");

  return (
    <>
      <div className="relative mt-8 ml-auto w-[197px]">
        <select
          aria-label="Departure month"
          value={month}
          onChange={(event) => setMonth(event.target.value)}
          className="h-[50px] w-full appearance-none rounded-full bg-blush px-[18px] text-ink"
        >
          {months.map((value) => (
            <option key={value} value={value}>{formatMonth(`${value}-01`)}</option>
          ))}
        </select>
        <ChevronDown aria-hidden="true" className="pointer-events-none absolute top-1/2 right-4 size-5 -translate-y-1/2 text-ink" />
      </div>

      <table className="mt-[18px] block w-full border-separate border-spacing-y-[13px] lg:table">
        <caption className="sr-only">Departures in {formatMonth(`${month}-01`)}</caption>
        <thead className="sr-only lg:not-sr-only lg:table-header-group">
          <tr className="text-left text-white [&>th]:h-[70px] [&>th]:bg-ink [&>th]:font-display [&>th]:text-xl [&>th]:font-light">
            <th scope="col" className="rounded-l-[10px] pl-[29px]">Trip and days</th>
            <th scope="col">Trip Dates</th>
            <th scope="col">Price</th>
            <th scope="col">Spots Left</th>
            <th scope="col" className="rounded-r-[10px]"><span className="sr-only">Booking</span></th>
          </tr>
        </thead>
        <tbody className="grid gap-4 md:grid-cols-2 lg:table-row-group">
          {departures.filter((departure) => monthOf(departure) === month).map((departure) => {
            const soldOut = departure.spotsLeft <= 0;
            return (
              <tr key={departure.id} className="grid gap-3 rounded-[10px] bg-white p-5 text-ink shadow-card lg:table-row lg:p-0 [&>td]:lg:h-[85px] [&>td]:lg:align-middle">
                <td className="rounded-l-[10px] lg:pl-[29px]">
                  <span className="mr-2.5 text-lg font-semibold">{departure.tripName}</span>
                  <span className="text-sm whitespace-nowrap text-muted">({departure.days} {departure.days === 1 ? "Day" : "Days"})</span>
                </td>
                <td className="leading-[26px]">
                  <span className="block">Starts: {formatDate(departure.startDate)}</span>
                  <span className="block">Ends: {formatDate(departure.endDate)}</span>
                </td>
                <td className="font-serif text-2xl font-semibold">USD {departure.price.toLocaleString("en-US")}</td>
                <td>
                  <span className={cn("inline-flex h-[46px] items-center rounded-full px-[19px] text-sm", soldOut ? "bg-[#ffdcdd] text-brand" : "bg-[#ffe8cd] text-[#9a4a06]")}>
                    {departure.spotsLeft} {departure.spotsLeft === 1 ? "Space" : "Spaces"} Left
                  </span>
                </td>
                <td className="rounded-r-[10px] lg:pr-[13px] lg:text-right">
                  {soldOut ? (
                    <span className="inline-flex h-[58px] w-[147px] items-center justify-center rounded-full bg-line font-button text-[15px]">Sold Out</span>
                  ) : (
                    <ButtonLink href={routes.book(departure.tripSlug, { departure: departure.startDate })} arrow aria-label={`Book Now: ${departure.tripName}, ${formatDate(departure.startDate)}`}>
                      Book Now
                    </ButtonLink>
                  )}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </>
  );
}
