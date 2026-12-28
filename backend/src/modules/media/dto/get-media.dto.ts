import { z } from 'zod';

export const GetMediaDto = z.object({
  search: z.string().optional(),
  page: z.string().optional(),
  perPage: z.string().optional(),
  // Restricts the media library browse list by type. Without this, videos
  // would also show up — unselectable-but-confusing — in image-only pickers
  // (page banners, blog covers, ...).
  type: z.enum(['image', 'video']).optional(),
});

export type GetMediaDtoType = z.infer<typeof GetMediaDto>;
