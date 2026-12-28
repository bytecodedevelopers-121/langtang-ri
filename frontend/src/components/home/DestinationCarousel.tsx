"use client";

import Image from "next/image";
import { ButtonLink } from "@/components/ui/Button";
import { CarouselDots } from "@/components/ui/CarouselDots";
import { routes } from "@/config/routes";
import type { Destination } from "@/features/destinations/types/destination.types";
import { useRotator } from "@/hooks/useRotator";
import { cn } from "@/lib/utils";

export function DestinationCarousel({ destinations }: { destinations: Destination[] }) {
  const { active, goTo, offsetOf, handlers } = useRotator(destinations.length);

  return (
    <div role="group" aria-roledescription="carousel" aria-label="Top destinations" className="touch-pan-y" {...handlers}>
      <ul className="relative mx-auto mt-14 aspect-[430/636] w-[min(430px,78vw)]">
        {destinations.map((destination, index) => {
          const offset = offsetOf(index);
          const isActive = offset === 0;
          return (
            <li
              key={destination.slug}
              style={{ transform: `translateX(${offset * 70}%) scale(${isActive ? 1 : 0.843})` }}
              className={cn(
                "absolute inset-0 overflow-hidden rounded-3xl bg-ink transition duration-500",
                isActive ? "z-10" : "blur-[2px]",
                Math.abs(offset) > 1 && "invisible opacity-0",
              )}
            >
              <div inert={!isActive} className="size-full">
                {destination.image && <Image src={destination.image} alt="" fill sizes="(min-width: 560px) 430px, 78vw" className="object-cover" />}
                <div className="absolute inset-x-0 bottom-0 h-1/2 bg-linear-to-t from-black to-transparent" />
                <div className="absolute inset-x-0 bottom-0 flex items-center justify-between gap-3 px-6 pb-9 text-white sm:px-[42px]">
                  <div>
                    <h3 className="font-serif text-2xl font-semibold">{destination.name}</h3>
                    <p className="mt-1 text-sm">{destination.tagline}</p>
                  </div>
                  <ButtonLink href={routes.destination(destination.slug)} variant="ghost" arrow aria-label={`View all trips in ${destination.name}`} className="max-sm:px-5">
                    View All
                  </ButtonLink>
                </div>
              </div>
              {!isActive && (
                <button type="button" aria-label={`Show ${destination.name}`} onClick={() => goTo(index)} className="absolute inset-0" />
              )}
            </li>
          );
        })}
      </ul>
      <CarouselDots labels={destinations.map(({ name }) => `Go to ${name}`)} active={active} onSelect={goTo} className="mt-8 lg:hidden" />
    </div>
  );
}
