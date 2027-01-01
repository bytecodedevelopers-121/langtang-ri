"use client";

import { CarouselDots } from "@/components/ui/CarouselDots";
import type { Testimonial } from "@/features/testimonials/types/testimonial.types";
import { useRotator } from "@/hooks/useRotator";
import { cn } from "@/lib/utils";
import { TestimonialCard } from "./TestimonialCard";

interface TestimonialCarouselProps {
  testimonials: Testimonial[];
  label?: string;
  /** Fills the width with one review, for columns too narrow to show its neighbours. */
  isSingle?: boolean;
}

export function TestimonialCarousel({ testimonials, label = "Testimonials", isSingle = false }: TestimonialCarouselProps) {
  const { active, goTo, offsetOf, handlers } = useRotator(testimonials.length);

  return (
    <div role="group" aria-roledescription="carousel" aria-label={label} className="touch-pan-y" {...handlers}>
      <ul className={cn("relative grid", isSingle ? "pb-14" : "mx-auto mt-16 w-[min(557px,86vw)] pb-28")}>
        {testimonials.map((testimonial, index) => {
          const offset = offsetOf(index);
          const isActive = offset === 0;
          return (
            <li
              key={testimonial.id}
              aria-hidden={!isActive}
              style={{ transform: `translate(calc(${offset} * (100% + 36px)), ${isActive || isSingle ? 0 : 79}px)` }}
              className={cn("col-start-1 row-start-1 transition duration-500", Math.abs(offset) > (isSingle ? 0 : 1) && "invisible opacity-0")}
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
