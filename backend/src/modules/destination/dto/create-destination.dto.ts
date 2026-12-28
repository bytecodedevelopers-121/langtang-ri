import { z } from 'zod';

export const CreateDestinationDto = z.object({
  name: z.string().trim().min(1).max(100),
  tagline: z.string().trim().max(255).nullable().optional(),
  imageUrl: z.url({ protocol: /^https?$/ }).max(2000).nullable().optional(),
  sortOrder: z.number().int().min(0).optional(),
  isActive: z.boolean().optional(),
});

export type CreateDestinationDtoType = z.infer<typeof CreateDestinationDto>;
