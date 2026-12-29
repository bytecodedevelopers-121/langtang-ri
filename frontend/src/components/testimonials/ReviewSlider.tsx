"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import Image from "next/image";
import { useRef, useState, type KeyboardEvent, type TouchEvent } from "react";
import { StarRating } from "@/components/ui/StarRating";
import type { Testimonial } from "@/features/testimonials/types/testimonial.types";
import { cn } from "@/lib/utils";

/** Longer reviews are shortened, so that the slider keeps a steady height. */
const LONGEST = 420;
/** How far a finger must move to change the slide. */
const SWIPE = 50;
/** More than this many dots are hard to read; the counter is enough. */
const MOST_DOTS = 10;

const shorten = (text: string) => `${text.slice(0, LONGEST).replace(/\s+\S*$/, "")}…`;
const navButton = "grid size-11 shrink-0 place-items-center rounded-full transition-colors";

function Slide({ review, position }: { review: Testimonial; position: string }) {
  const [isExpanded, setIsExpanded] = useState(false);
  const { name, role, photoUrl, rating, quote } = review;
  const isLong = quote.length > LONGEST;

  return (
    <figure role="group" aria-roledescription="slide" aria-label={position} className={cn("grid items-center gap-8 lg:gap-14", photoUrl ? "md:grid-cols-[minmax(0,320px)_minmax(0,1fr)]" : "mx-auto max-w-[720px] text-center")}>
      {photoUrl && (
        <div className="relative aspect-[4/3] overflow-hidden rounded-2xl bg-line md:aspect-[4/5]">
          <Image src={photoUrl} alt={name} fill sizes="(min-width: 768px) 320px, 90vw" className="object-cover" />
        </div>
      )}
      <div className="min-w-0 md:min-h-[360px] md:content-center">
        {rating && <StarRating rating={rating} className={cn("gap-1.5 text-amber", !photoUrl && "justify-center")} starClassName="size-[18px]" />}
        <blockquote className="mt-6 leading-[1.75] break-words whitespace-pre-line md:text-[17px]">“{isLong && !isExpanded ? shorten(quote) : quote}”</blockquote>
        {isLong && <button type="button" aria-expanded={isExpanded} onClick={() => setIsExpanded(!isExpanded)} className="mt-3 text-sm text-brand hover:underline">{isExpanded ? "Show less" : "Read full review"}</button>}
        <figcaption className="mt-8">
          <span className="block text-xl break-words text-ink">{name}</span>
          <span className="mt-1 block text-sm text-muted">{role}</span>
        </figcaption>
      </div>
    </figure>
  );
}

/** One review at a time, changed with the buttons, the arrow keys or a swipe. */
export function ReviewSlider({ reviews }: { reviews: Testimonial[] }) {
  const [index, setIndex] = useState(0);
  const touchStart = useRef<number | null>(null);
  const count = reviews.length;
  const review = reviews[index]!;
  const move = (by: number) => setIndex((current) => (current + by + count) % count);

  const onKeyDown = (event: KeyboardEvent) => {
    if (event.key === "ArrowLeft") move(-1);
    if (event.key === "ArrowRight") move(1);
  };
  const onTouchEnd = (event: TouchEvent) => {
    const distance = touchStart.current === null ? 0 : event.changedTouches[0]!.clientX - touchStart.current;
    touchStart.current = null;
    if (Math.abs(distance) > SWIPE) move(distance < 0 ? 1 : -1);
  };

  return (
    <div
      role="region"
      aria-roledescription="carousel"
      aria-label="Traveler reviews"
      {...(count > 1 && { onKeyDown, onTouchStart: (event: TouchEvent) => { touchStart.current = event.touches[0]!.clientX; }, onTouchEnd })}
    >
      <div aria-live="polite"><Slide key={review.id} review={review} position={`${index + 1} of ${count}`} /></div>
      {count > 1 && (
        <div className="mt-8 flex items-center justify-center gap-4 lg:mt-10">
          <button type="button" aria-label="Previous review" onClick={() => move(-1)} className={cn(navButton, "bg-line text-muted hover:bg-blush-deep")}><ChevronLeft aria-hidden="true" className="size-5" /></button>
          {count <= MOST_DOTS && (
            <div aria-hidden="true" className="flex items-center gap-2">
              {reviews.map(({ id }, dot) => <span key={id} className={cn("h-1.5 rounded-full transition-all", dot === index ? "w-6 bg-brand" : "w-1.5 bg-[#dcdcdc]")} />)}
            </div>
          )}
          <span className="text-[13px] text-muted tabular-nums">{index + 1} / {count}</span>
          <button type="button" aria-label="Next review" onClick={() => move(1)} className={cn(navButton, "bg-brand text-white hover:bg-brand-dark")}><ChevronRight aria-hidden="true" className="size-5" /></button>
        </div>
      )}
    </div>
  );
}
