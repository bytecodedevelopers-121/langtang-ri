"use client";

import { CarouselDots } from "@/components/ui/CarouselDots";
import type { Testimonial } from "@/features/testimonials/types/testimonial.types";
import { useRotator } from "@/hooks/useRotator";
import { cn } from "@/lib/utils";
import { TestimonialCard } from "./TestimonialCard";

export function TestimonialCarousel({ testimonials, label = "Testimonials" }: { testimonials: Testimonial[]; label?: string }) {
  const { active, goTo, offsetOf, handlers } = useRotator(testimonials.length);

  return (
    <div role="group" aria-roledescription="carousel" aria-label={label} className="touch-pan-y" {...handlers}>
      <ul className="relative mx-auto mt-16 grid w-[min(557px,86vw)] pb-28">
        {testimonials.map((testimonial, index) => {
          const offset = offsetOf(index);
          const isActive = offset === 0;
          return (
            <li
              key={testimonial.id}
              aria-hidden={!isActive}
              style={{ transform: `translate(calc(${offset} * (100% + 36px)), ${isActive ? 0 : 79}px)` }}
              className={cn("col-start-1 row-start-1 transition duration-500", Math.abs(offset) > 1 && "invisible opacity-0")}
            >
              <TestimonialCard testimonial={testimonial} isActive={isActive} isClamped />
            </li>
          );
        })}
      </ul>
      <CarouselDots labels={testimonials.map(({ name }) => `Show the review by ${name}`)} active={active} onSelect={goTo} />
    </div>
  );
}
