"use client";

import { ChevronDown } from "lucide-react";
import { useRef } from "react";
import { RichText } from "@/components/ui/RichText";
import type { ItineraryDay } from "@/features/packages/types/package-details.types";

export function Itinerary({ intro, days }: { intro: string; days: ItineraryDay[] }) {
  const list = useRef<HTMLOListElement>(null);
  const setAll = (open: boolean) => {
    for (const day of list.current?.querySelectorAll("details") ?? []) day.open = open;
  };

  return (
    <section id="itinerary" className="lg:scroll-mt-3">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h2 className="font-display text-[32px] leading-tight text-ink">{days.length}-Day Itinerary</h2>
        <div className="flex gap-2 text-sm print:hidden">
          <button type="button" onClick={() => setAll(true)} className="h-[42px] rounded-full border border-[#e4d9d5] px-3 text-ink hover:border-brand">Expand All</button>
          <button type="button" onClick={() => setAll(false)} className="h-[42px] rounded-full border border-[#e4d9d5] px-3 text-muted hover:border-brand">Collapse All</button>
        </div>
      </div>
      <RichText html={intro} className="mt-6 leading-[26px] tracking-[0.025em]" />
      <ol ref={list} className="mt-8 divide-y divide-[#e4d9d5] rounded-xl border border-[#e4d9d5]">
        {days.map((day, index) => (
          <li key={`${index}-${day.title}`}>
            <details open={index < 2} className="group">
              <summary className="flex cursor-pointer list-none items-baseline gap-4 px-4 py-6 sm:px-6 [&::-webkit-details-marker]:hidden">
                <span className="w-12 shrink-0 text-sm whitespace-nowrap text-brand">Day {String(index + 1).padStart(2, "0")}</span>
                <span className="min-w-0 grow font-display text-xl font-light text-ink">{day.title}</span>
                <ChevronDown aria-hidden="true" className="size-4 shrink-0 self-center transition-transform group-open:rotate-180" />
              </summary>
              <div className="-mt-2 px-4 pb-6 sm:pr-6 sm:pl-[88px]">
                <RichText html={day.description} className="leading-[26px]" />
                {day.facts.length > 0 && <p className="mt-2 text-sm text-[#b45309]">{day.facts.join(" · ")}</p>}
              </div>
            </details>
          </li>
        ))}
      </ol>
    </section>
  );
}
