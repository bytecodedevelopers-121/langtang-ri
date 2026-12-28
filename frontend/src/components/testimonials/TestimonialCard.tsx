import Image from "next/image";
import { StarRating } from "@/components/ui/StarRating";
import type { Testimonial } from "@/features/testimonials/types/testimonial.types";
import { cn } from "@/lib/utils";

function QuoteMark() {
  return (
    <svg viewBox="0 0 24 20" fill="none" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" aria-hidden="true" className="size-7">
      {[1, 13.8].map((x) => (
        <path key={x} transform={`translate(${x} 1)`} d="M8.5 4.3c0 2 0 3-.6 3.6-.6.7-1.6.7-3.6.7s-3 0-3.6-.7C0 7.3 0 6.3 0 4.3S0 1.3.7.6C1.3 0 2.3 0 4.3 0s3 0 3.6.6c.6.7.6 1.7.6 3.7Zm0-1V8c0 4.2-2.7 7.8-6.4 9.1" />
      ))}
    </svg>
  );
}

interface TestimonialCardProps {
  testimonial: Testimonial;
  /** Fills the quote badge in red. */
  isActive?: boolean;
  /** Shortens long reviews, for the carousel. */
  isClamped?: boolean;
}

export function TestimonialCard({ testimonial, isActive, isClamped }: TestimonialCardProps) {
  const { name, role, photoUrl, rating, quote } = testimonial;
  return (
    <article className="relative flex h-full flex-col rounded-[19px] bg-blush px-6 pt-8 pb-12 sm:px-8">
      <div className="flex items-start gap-3.5">
        {photoUrl ? (
          <Image src={photoUrl} alt="" width={61} height={61} className="size-[61px] shrink-0 rounded-full object-cover" />
        ) : (
          <span aria-hidden="true" className="grid size-[61px] shrink-0 place-items-center rounded-full bg-blush-deep font-display text-2xl text-brand">{name.charAt(0).toUpperCase()}</span>
        )}
        <div className="min-w-0 grow pt-1">
          <h3 className="font-display text-xl font-light break-words text-ink">{name}</h3>
          <p className="text-xs text-muted">{role}</p>
        </div>
        {rating && <StarRating rating={rating} className="shrink-0 gap-0.5 pt-1 text-amber" starClassName="size-3" />}
      </div>
      <blockquote className={cn("mt-2 leading-[26px] tracking-[0.025em] break-words whitespace-pre-line", isClamped && "line-clamp-6")}>“{quote}”</blockquote>
      <span className={cn("absolute bottom-0 left-1/2 grid size-[62px] -translate-x-1/2 translate-y-1/2 place-items-center rounded-full border-[3px] border-surface transition-colors", isActive ? "bg-brand text-surface" : "bg-surface text-brand")}>
        <QuoteMark />
      </span>
    </article>
  );
}
