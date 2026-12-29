import { ArrowRight, Footprints } from "lucide-react";
import Link from "next/link";
import { ReviewSlider } from "@/components/testimonials/ReviewSlider";
import { StarRating } from "@/components/ui/StarRating";
import { routes } from "@/config/routes";
import type { Testimonial } from "@/features/testimonials/types/testimonial.types";

const reviewCount = (count: number) => `${count} ${count === 1 ? "review" : "reviews"}`;

/** The reviews of this package, one at a time, and their average. */
export function TravellerReviews({ reviews }: { reviews: Testimonial[] }) {
  const ratings = reviews.flatMap(({ rating }) => rating ?? []);
  const average = ratings.reduce((sum, rating) => sum + rating, 0) / ratings.length;

  return (
    <section className="print:hidden">
      <header>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="inline-flex items-center gap-2 text-sm text-brand"><Footprints aria-hidden="true" className="size-4" />Reviews</p>
          <p className="rounded-full bg-blush px-3 py-1 text-[13px] text-body">{reviewCount(reviews.length)}</p>
        </div>
        <div className="mt-2 flex flex-wrap items-end justify-between gap-3">
          <h2 className="font-display text-[32px] leading-tight text-ink">Traveler Reviews</h2>
          <Link href={routes.testimonials} className="group inline-flex items-center gap-2 text-[15px] font-bold text-brand hover:underline">
            Read all traveler reviews
            <ArrowRight aria-hidden="true" className="size-4 transition-transform group-hover:translate-x-1" />
          </Link>
        </div>
        <span aria-hidden="true" className="mt-3 block h-1 w-12 rounded-full bg-brand" />
      </header>
      <div className="mt-6 rounded-[20px] border border-line bg-white px-5 py-10 sm:px-10 md:py-12"><ReviewSlider reviews={reviews} /></div>
      {ratings.length > 0 && (
        <p className="mt-5 flex flex-wrap items-center justify-center gap-x-2 gap-y-1 text-[15px]">
          <StarRating rating={average} className="text-amber" />
          <span><strong className="text-ink">{average.toFixed(1)}</strong> average from {reviewCount(ratings.length)}</span>
        </p>
      )}
    </section>
  );
}
