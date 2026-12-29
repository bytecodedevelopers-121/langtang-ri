import { z } from 'zod';
import { booleanQueryParam } from '../../../common/dto/zod-helpers';

export const GetTestimonialsDto = z.object({
  page: z.string().optional(),
  perPage: z.string().optional(),
  /** A testimonial with both a review and a video is returned for either kind. */
  kind: z.enum(['written', 'video']).optional(),
  /** The slug of a package, for only the ones about that trip. */
  package: z.string().optional(),
});

export type GetTestimonialsDtoType = z.infer<typeof GetTestimonialsDto>;

export const GetTestimonialsAdminDto = GetTestimonialsDto.extend({
  search: z.string().optional(),
  isActive: booleanQueryParam,
});

export type GetTestimonialsAdminDtoType = z.infer<typeof GetTestimonialsAdminDto>;
