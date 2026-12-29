"use client";

import { Minus, Plus } from "lucide-react";
import { useState } from "react";
import { ButtonLink } from "@/components/ui/Button";
import { routes } from "@/config/routes";
import { groupPriceFor, priceNow } from "@/features/bookings/lib/quote";
import type { GroupPrice } from "@/features/packages/types/package-details.types";
import { formatUsd } from "@/lib/format";
import { cn } from "@/lib/utils";

/** Rows shown before "Show all", so that the card stays short enough for its button to be in view. */
const SHOWN = 3;
const stepButton = "grid size-9 place-items-center rounded-full bg-blush text-ink hover:bg-blush-deep disabled:pointer-events-none disabled:opacity-40";
const travelersText = (count: number) => `${count} ${count === 1 ? "traveler" : "travelers"}`;

interface GroupPricingProps {
  slug: string;
  /** Smallest group first; at least one. */
  prices: GroupPrice[];
  /** What someone in a group below the first row pays. */
  packagePrice: number;
}

/** What each person pays for the chosen size of group, and how to pay less. */
export function GroupPricing({ slug, prices, packagePrice }: GroupPricingProps) {
  const largest = prices.at(-1)!.maxPeople;
  const [travelers, setTravelers] = useState(Math.min(2, largest));
  const [isExpanded, setIsExpanded] = useState(false);

  const current = groupPriceFor(prices, travelers);
  const active = current ? prices.indexOf(current) : -1;
  const rate = current ? priceNow(current) : packagePrice;
  const alone = groupPriceFor(prices, 1);
  const saving = ((alone ? priceNow(alone) : packagePrice) - rate) * travelers;
  const next = prices.slice(active + 1).find((row) => priceNow(row) < rate);
  const more = next ? next.minPeople - travelers : 0;

  const canCollapse = prices.length > SHOWN;
  const start = Math.min(Math.max(0, active - 1), Math.max(0, prices.length - SHOWN));
  const rows = canCollapse && !isExpanded ? prices.slice(start, start + SHOWN) : prices;

  return (
    <div className="mt-5">
      <div role="group" aria-label="Number of travelers" className="flex items-center justify-between rounded-full border border-line p-1.5">
        <button type="button" aria-label="One traveler fewer" disabled={travelers <= 1} onClick={() => setTravelers(travelers - 1)} className={stepButton}><Minus aria-hidden="true" className="size-4" /></button>
        <p role="status" className="text-sm font-bold text-ink">{travelersText(travelers)}</p>
        <button type="button" aria-label="One traveler more" disabled={travelers >= largest} onClick={() => setTravelers(travelers + 1)} className={stepButton}><Plus aria-hidden="true" className="size-4" /></button>
      </div>

      <div className="mt-4 rounded-2xl border border-line p-4">
        <h2 className="text-xs font-bold tracking-wide text-muted uppercase">Price by group size</h2>
        <ul className="mt-2.5 space-y-1.5">
          {rows.map((row) => {
            const isActive = row === current;
            return (
              <li key={row.minPeople} aria-current={isActive || undefined} className={cn("flex items-center justify-between gap-3 rounded-xl px-3 py-2 text-sm transition-colors", isActive ? "bg-brand font-bold text-white" : "text-ink")}>
                <span>{row.minPeople === row.maxPeople ? row.minPeople : `${row.minPeople}–${row.maxPeople}`} {row.maxPeople === 1 ? "person" : "people"}</span>
                <span className="text-right">
                  {row.offerPrice !== null && <s className="mr-1.5 font-normal opacity-70"><span className="sr-only">Usually </span>{formatUsd(row.price)}</s>}
                  {formatUsd(priceNow(row))} <span className={isActive ? "text-white/80" : "text-muted"}>/ person</span>
                </span>
              </li>
            );
          })}
        </ul>
        {canCollapse && (
          <button type="button" aria-expanded={isExpanded} onClick={() => setIsExpanded(!isExpanded)} className="mt-2 text-xs font-bold text-brand hover:underline">
            {isExpanded ? "Show fewer" : `Show all ${prices.length} group sizes`}
          </button>
        )}
        {next && (
          <div className="mt-3 flex items-center justify-between gap-3 rounded-xl bg-blush px-3 py-2.5">
            <p className="text-sm">
              Add {more} more {more === 1 ? "traveler" : "travelers"} and pay <strong className="text-ink">{formatUsd(priceNow(next))}</strong> each: save {formatUsd(rate - priceNow(next))} per person.
            </p>
            <button type="button" aria-label={`Change to ${travelersText(next.minPeople)}`} onClick={() => setTravelers(next.minPeople)} className="h-10 shrink-0 rounded-full bg-brand px-4 text-white transition-colors hover:bg-brand-dark">+{more}</button>
          </div>
        )}
        {saving > 0 && <p className="mt-3 text-sm font-bold text-ink">Your group saves {formatUsd(saving)} compared with traveling alone.</p>}
      </div>

      <ButtonLink href={routes.book(slug, { travelers })} arrow className="mt-5 w-full">Book Now</ButtonLink>
    </div>
  );
}
