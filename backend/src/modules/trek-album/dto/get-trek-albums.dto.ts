import { TrekAlbumStatus } from '@prisma/client';
import { z } from 'zod';

export const GetTrekAlbumsDto = z.object({
  page: z.string().optional(),
  perPage: z.string().optional(),
});

export const GetTrekAlbumsAdminDto = GetTrekAlbumsDto.extend({
  search: z.string().optional(),
  status: z.enum(TrekAlbumStatus).optional(),
});

export type GetTrekAlbumsDtoType = z.infer<typeof GetTrekAlbumsDto>;
export type GetTrekAlbumsAdminDtoType = z.infer<typeof GetTrekAlbumsAdminDto>;
