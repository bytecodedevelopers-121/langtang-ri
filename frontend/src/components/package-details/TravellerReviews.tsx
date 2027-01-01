import Link from "next/link";
import { TestimonialCarousel } from "@/components/testimonials/TestimonialCarousel";
import { routes } from "@/config/routes";
import type { Testimonial } from "@/features/testimonials/types/testimonial.types";

/** More dots than this don't fit on a phone. The link leads to the rest. */
const MOST_SHOWN = 10;

/** The reviews of this package and their average. In the main column, so that the booking card stays beside them. */
export function TravellerReviews({ reviews, tripName }: { reviews: Testimonial[]; tripName: string }) {
  const ratings = reviews.flatMap(({ rating }) => rating ?? []);
  const average = ratings.reduce((sum, rating) => sum + rating, 0) / ratings.length;

  // At least as tall as the booking card, which would otherwise be pushed up here.
  return (
    <section id="reviews" className="min-w-0 lg:min-h-[572px] lg:scroll-mt-3 print:hidden">
      <h2 className="font-display text-[32px] leading-tight text-ink">Traveler Reviews</h2>
      <p className="mt-4 leading-[26px] tracking-[0.025em]">
        What travelers say about the {tripName}.
        {ratings.length > 0 && ` Rated ${average.toFixed(1)} out of 5 from ${ratings.length} ${ratings.length === 1 ? "review" : "reviews"}.`}{" "}
        <Link href={routes.testimonials} className="font-bold whitespace-nowrap text-brand hover:underline">Read all traveler reviews</Link>
      </p>
      <div className="mt-8 overflow-hidden"><TestimonialCarousel testimonials={reviews.slice(0, MOST_SHOWN)} label="Traveler reviews" isSingle /></div>
    </section>
  );
}
