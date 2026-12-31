import Link from "next/link";
import { TestimonialCarousel } from "@/components/testimonials/TestimonialCarousel";
import { Container } from "@/components/ui/Container";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { routes } from "@/config/routes";
import type { Testimonial } from "@/features/testimonials/types/testimonial.types";

/** More dots than this don't fit on a phone. The link leads to the rest. */
const MOST_SHOWN = 10;

/** The reviews of this package and their average. Laid out like the testimonials on the home page, across the whole page. */
export function TravellerReviews({ reviews, tripName }: { reviews: Testimonial[]; tripName: string }) {
  const ratings = reviews.flatMap(({ rating }) => rating ?? []);
  const average = ratings.reduce((sum, rating) => sum + rating, 0) / ratings.length;

  return (
    <section className="overflow-hidden pt-16 pb-6 lg:pt-20 print:hidden">
      <Container>
        <SectionHeading title="Traveler Reviews">
          What travelers say about the {tripName}.
          {ratings.length > 0 && ` Rated ${average.toFixed(1)} out of 5 from ${ratings.length} ${ratings.length === 1 ? "review" : "reviews"}.`}{" "}
          <Link href={routes.testimonials} className="font-bold whitespace-nowrap text-brand hover:underline">Read all traveler reviews</Link>
        </SectionHeading>
      </Container>
      <TestimonialCarousel testimonials={reviews.slice(0, MOST_SHOWN)} label="Traveler reviews" />
    </section>
  );
}
