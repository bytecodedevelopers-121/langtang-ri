import { TestimonialForm } from "@/components/testimonial/TestimonialForm";
import { EditScreen } from "@/components/resource/EditScreen";
import { PATHS } from "@/constants/PATHS";
import { WEBSITE } from "@/constants/WEBSITE";
import { testimonialHooks } from "@/hooks/queries/useTestimonials";

export default function TestimonialDetailPage() {
  return (
    <EditScreen
      hooks={testimonialHooks}
      one="testimonial"
      listPath={PATHS.TESTIMONIALS}
      title={({ name }) => name}
      websiteUrl={({ isActive }) => (isActive ? WEBSITE.testimonials() : undefined)}
    >
      {(item, form) => <TestimonialForm defaultValues={item} {...form} />}
    </EditScreen>
  );
}
