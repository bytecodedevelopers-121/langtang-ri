"use client";

import Image from "next/image";
import Link from "next/link";
import { CarouselDots } from "@/components/ui/CarouselDots";
import { routes } from "@/config/routes";
import type { Adventure } from "@/features/adventures/types/adventure.types";
import { useRotator } from "@/hooks/useRotator";
import { cn } from "@/lib/utils";

/** How far each card drops and tilts, by distance from the centre. */
const ARC = [
  { drop: 0, tilt: 0 },
  { drop: 9, tilt: 3.5 },
  { drop: 40, tilt: 7.1 },
];

export function AdventureCarousel({ adventures }: { adventures: Adventure[] }) {
  const { active, goTo, offsetOf, handlers } = useRotator(adventures.length, 2);

  return (
    <div role="group" aria-roledescription="carousel" aria-label="Popular adventures" className="touch-pan-y" {...handlers}>
      <ul className="relative mt-14 h-[330px] [--step:248px] xl:[--step:268px]">
        {adventures.map((adventure, index) => {
          const offset = offsetOf(index);
          const arc = ARC[Math.abs(offset)] ?? ARC[ARC.length - 1]!;
          return (
            <li
              key={adventure.slug}
              style={{ transform: `translate(calc(-50% + ${offset} * var(--step)), ${arc.drop}px) rotate(${Math.sign(offset) * arc.tilt}deg)` }}
              className={cn("absolute left-1/2 w-[230px] transition duration-500", Math.abs(offset) >= ARC.length && "invisible opacity-0")}
            >
              <Link href={routes.experience(adventure.slug)} prefetch={false} onFocus={() => goTo(index)} className="group block rounded-[18px] text-center">
                <span className="relative block aspect-square overflow-hidden rounded-[18px] bg-line">
                  {adventure.image && (
                    <Image src={adventure.image} alt="" fill sizes="230px" className="object-cover transition-transform duration-500 group-hover:scale-105" />
                  )}
                </span>
                <span className="mt-3 block font-display text-xl font-light text-ink">{adventure.name}</span>
                <span className="text-xs tracking-[0.02em] text-muted group-hover:text-brand">See More</span>
              </Link>
            </li>
          );
        })}
      </ul>
      <CarouselDots labels={adventures.map(({ name }) => `Show ${name}`)} active={active} onSelect={goTo} className="mt-6" />
    </div>
  );
}
