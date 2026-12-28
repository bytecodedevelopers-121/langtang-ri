"use client";

import { useState } from "react";
import { PackageCard } from "@/components/packages/PackageCard";
import { ArrowIcon } from "@/components/ui/ArrowIcon";
import { CarouselDots } from "@/components/ui/CarouselDots";
import { SEASONS, type Season, type TravelPackage } from "@/features/packages/types/package.types";
import { useScrollCarousel } from "@/hooks/useScrollCarousel";
import { cn } from "@/lib/utils";

const arrowButton =
  "absolute top-[182px] z-10 hidden size-[84px] place-items-center rounded-full bg-white text-brand shadow-card transition hover:bg-brand hover:text-white disabled:pointer-events-none disabled:opacity-0 md:grid";

export function SeasonalPicksCarousel({ packages }: { packages: TravelPackage[] }) {
  const seasons = SEASONS.filter((option) => packages.some((item) => item.seasons.includes(option)));
  const [season, setSeason] = useState<Season>(seasons[0] ?? SEASONS[0]);
  const { ref, index, stops, goTo } = useScrollCarousel<HTMLUListElement>();
  const visible = packages.filter((item) => item.seasons.includes(season));

  const choose = (next: Season) => {
    setSeason(next);
    ref.current?.scrollTo({ left: 0 });
  };

  return (
    <>
      <div role="group" aria-label="Travel months" className="mt-6 flex flex-wrap justify-center gap-3 sm:gap-4">
        {seasons.map((option) => (
          <button
            key={option}
            type="button"
            aria-pressed={option === season}
            onClick={() => choose(option)}
            className={cn(
              "h-[50px] w-[148px] rounded-full border text-sm font-semibold transition-colors",
              option === season ? "border-2 border-brand bg-white text-brand" : "border-line bg-surface hover:border-brand",
            )}
          >
            {option}
          </button>
        ))}
      </div>

      <div className="relative mt-[54px]">
        <button type="button" aria-label="Previous treks" disabled={index === 0} onClick={() => goTo(index - 1)} className={cn(arrowButton, "-left-4")}>
          <ArrowIcon className="size-9 rotate-180" />
        </button>
        <ul
          ref={ref}
          tabIndex={0}
          aria-label={`Treks for ${season}`}
          className="scrollbar-none relative -mx-3 flex snap-x snap-mandatory gap-6 overflow-x-auto px-3 pt-6 pb-10 -mt-6 scroll-px-3"
        >
          {visible.map((item) => (
            <li key={item.slug} className="w-[min(424px,88%)] shrink-0 snap-start md:w-[calc((100%-24px)/2)] lg:w-[calc((100%-48px)/3)]">
              <PackageCard item={item} />
            </li>
          ))}
        </ul>
        <button type="button" aria-label="Next treks" disabled={index >= stops - 1} onClick={() => goTo(index + 1)} className={cn(arrowButton, "-right-4")}>
          <ArrowIcon className="size-9" />
        </button>
      </div>
      <CarouselDots labels={Array.from({ length: stops }, (_, stop) => `Go to trek ${stop + 1}`)} active={index} onSelect={goTo} />
    </>
  );
}
