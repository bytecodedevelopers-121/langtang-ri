import { z } from 'zod';
import { optionalText } from '../../common/dto/zod-helpers';

export const SavePageSeoDto = z.object({
  /** The page's address on the website, e.g. "/team" or "/destinations/nepal". */
  path: z.string().max(200).regex(/^(\/[a-z0-9]+(-[a-z0-9]+)*){1,3}$/, 'This is not the address of a page'),
  metaTitle: optionalText(120),
  metaDescription: optionalText(320),
});

export type SavePageSeoDtoType = z.infer<typeof SavePageSeoDto>;
