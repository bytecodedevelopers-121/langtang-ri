import { z } from 'zod';
import { richText } from '../../../common/dto/rich-text';

export const CreateTeamMemberDto = z.object({
  name: z.string().trim().min(1).max(255),
  position: z.string().trim().min(1).max(255),
  bio: richText(5000).nullable().optional(),
  photoUrl: z.url({ protocol: /^https?$/ }).max(2000).nullable().optional(),
  sortOrder: z.number().int().min(0).optional(),
  isActive: z.boolean().optional(),
});

export type CreateTeamMemberDtoType = z.infer<typeof CreateTeamMemberDto>;
