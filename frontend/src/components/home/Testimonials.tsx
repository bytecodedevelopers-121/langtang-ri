import { TestimonialCarousel } from "@/components/testimonials/TestimonialCarousel";
import { Container } from "@/components/ui/Container";
import { SectionHeading } from "@/components/ui/SectionHeading";
import type { HomeSections } from "@/features/site-pages/types/home.types";
import { getTestimonials } from "@/features/testimonials/api/get-testimonials";

export async function Testimonials({ heading, intro }: HomeSections["testimonials"]) {
  const testimonials = await getTestimonials(10);
  if (testimonials.length === 0) return null;

  return (
    <section id="testimonials" className="overflow-hidden py-10">
      <Container>
        <SectionHeading title={heading}>{intro}</SectionHeading>
      </Container>
      <TestimonialCarousel testimonials={testimonials} />
    </section>
  );
}
