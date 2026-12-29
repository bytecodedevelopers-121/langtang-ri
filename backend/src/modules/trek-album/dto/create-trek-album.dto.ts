import { z } from 'zod';

const captions = z.array(z.string().trim().max(200)).max(20);

/** The text fields of a multipart form, so everything arrives as a string. */
export const CreateTrekAlbumDto = z.object({
  name: z.string().trim().min(1).max(100),
  country: z.string().trim().max(100).optional(),
  trekName: z.string().trim().min(1).max(100),
  /** YYYY-MM, and not in the future. */
  trekMonth: z
    .union([z.literal(''), z.string().regex(/^(19|20)\d{2}-(0[1-9]|1[0-2])$/)])
    .optional()
    .refine((month) => !month || Date.parse(`${month}-01`) <= Date.now(), 'The trek month is in the future'),
  story: z.string().trim().min(1).max(600),
  /** A JSON list with one entry for each photo, in the same order. */
  captions: z
    .string()
    .optional()
    .transform((value, ctx) => {
      try {
        return captions.parse(JSON.parse(value || '[]'));
      } catch {
        ctx.addIssue({ code: 'custom', message: 'Invalid photo notes' });
        return z.NEVER;
      }
    }),
});

export type CreateTrekAlbumDtoType = z.infer<typeof CreateTrekAlbumDto>;
