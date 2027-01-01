import { z } from 'zod';

/** Staff only decide whether it shows. The words stay the traveller's. */
export const UpdateTrekAlbumDto = z.object({
  status: z.enum(['PUBLISHED', 'HIDDEN']),
});

export type UpdateTrekAlbumDtoType = z.infer<typeof UpdateTrekAlbumDto>;
