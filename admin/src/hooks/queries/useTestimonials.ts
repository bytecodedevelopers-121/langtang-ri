import { createResourceHooks } from "@/lib/resource";
import { testimonialService } from "@/services/testimonial.service";

export const testimonialHooks = createResourceHooks("testimonials", "Testimonial", testimonialService);
