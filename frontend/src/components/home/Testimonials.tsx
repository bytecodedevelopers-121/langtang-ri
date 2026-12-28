import { Container } from "@/components/ui/Container";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { getTestimonials } from "@/features/testimonials/api/get-testimonials";
import { TestimonialCarousel } from "./TestimonialCarousel";

export async function Testimonials() {
  const testimonials = await getTestimonials(10);
  if (testimonials.length === 0) return null;

  return (
    <section id="testimonials" className="overflow-hidden py-10">
      <Container>
        <SectionHeading title="Testimonials">What travellers say after coming home from the mountains with Langtang Ri.</SectionHeading>
      </Container>
      <TestimonialCarousel testimonials={testimonials} />
    </section>
  );
}
