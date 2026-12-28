import { TestimonialForm } from "@/components/testimonial/TestimonialForm";
import { CreateScreen } from "@/components/resource/CreateScreen";
import { PATHS } from "@/constants/PATHS";
import { testimonialHooks } from "@/hooks/queries/useTestimonials";

export default function CreateTestimonialPage() {
  return (
    <CreateScreen hooks={testimonialHooks} title="Add Testimonial" listPath={PATHS.TESTIMONIALS}>
      {(form) => <TestimonialForm {...form} />}
    </CreateScreen>
  );
}
