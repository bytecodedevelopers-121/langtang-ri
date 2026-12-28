import type { Metadata } from "next";
import { PageHero } from "@/components/sections/PageHero";
import { TestimonialCard } from "@/components/testimonials/TestimonialCard";
import { VideoGrid } from "@/components/testimonials/VideoGrid";
import { Container } from "@/components/ui/Container";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { routes } from "@/config/routes";
import { getTestimonials, getVideoTestimonials } from "@/features/testimonials/api/get-testimonials";

export const metadata: Metadata = {
  title: "Testimonials",
  description: "Watch and read what travellers say about trekking in Nepal, Tibet and Bhutan with Langtang Ri Trekking & Expedition.",
};

export default async function TestimonialsPage() {
  const [videos, reviews] = await Promise.all([getVideoTestimonials(), getTestimonials()]);

  return (
    <>
      {/* The design's banner has no photo yet, so this borrows one from the About page. */}
      <PageHero
        title="Testimonials"
        description="Stories from travellers who have walked with us."
        image="/images/about/snowfield.webp"
        path={routes.testimonials}
      />
      <div className="space-y-20 py-16 lg:py-20">
        {videos.length > 0 && (
          <section aria-label="Video testimonials">
            <Container>
              <SectionHeading title="What Our Customers Say">Travellers talk about their trip in their own words.</SectionHeading>
              <div className="mt-12"><VideoGrid videos={videos} /></div>
            </Container>
          </section>
        )}
        {reviews.length > 0 && (
          <section aria-label="Written reviews">
            <Container>
              <SectionHeading title="What Our Customers Wrote">Notes and reviews sent to us after the journey home.</SectionHeading>
              <ul className="mx-auto mt-12 grid max-w-[1011px] gap-x-[29px] gap-y-16 pb-8 md:grid-cols-2">
                {reviews.map((review) => <li key={review.id}><TestimonialCard testimonial={review} /></li>)}
              </ul>
            </Container>
          </section>
        )}
        {videos.length + reviews.length === 0 && (
          <Container><p className="text-center text-lg text-body">Stories from our travellers will be published here soon.</p></Container>
        )}
      </div>
    </>
  );
}
