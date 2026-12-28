import { createResourceService } from "@/lib/resource";
import type { Testimonial, TestimonialFormValues } from "@/types/testimonial";

export const testimonialService = createResourceService<Testimonial, TestimonialFormValues>("/testimonials");
