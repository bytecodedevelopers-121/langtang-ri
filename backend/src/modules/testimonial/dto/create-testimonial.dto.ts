import { z } from 'zod';
import { normalizeYoutubeUrl } from '../../../lib/youtube';

const YoutubeUrl = z
  .string()
  .max(500)
  .transform((value, ctx) => {
    const url = normalizeYoutubeUrl(value);
    if (url) return url;
    ctx.addIssue({ code: 'custom', message: 'Enter a link to a YouTube video' });
    return z.NEVER;
  });

export const CreateTestimonialDto = z.object({
  name: z.string().trim().min(1).max(255),
  role: z.string().trim().min(1).max(255).optional(),
  quote: z.string().trim().max(5000).nullable().optional(),
  rating: z.number().int().min(1).max(5).nullable().optional(),
  photoUrl: z.url({ protocol: /^https?$/ }).max(2000).nullable().optional(),
  videoUrl: YoutubeUrl.nullable().optional(),
  /** The trip it is about. Null when it is about the company. */
  packageId: z.string().min(1).nullable().optional(),
  sortOrder: z.number().int().min(0).optional(),
  isActive: z.boolean().optional(),
});

export type CreateTestimonialDtoType = z.infer<typeof CreateTestimonialDto>;
