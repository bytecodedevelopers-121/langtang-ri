import { z } from 'zod';

export const CreateActivityDto = z.object({
  name: z.string().trim().min(1).max(100),
  imageUrl: z.url({ protocol: /^https?$/ }).max(2000).nullable().optional(),
  sortOrder: z.number().int().min(0).optional(),
  isActive: z.boolean().optional(),
});

export type CreateActivityDtoType = z.infer<typeof CreateActivityDto>;
