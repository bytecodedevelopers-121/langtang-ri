import { z } from 'zod';
import { booleanQueryParam } from '../../../common/dto/zod-helpers';

export const GetTeamMembersDto = z.object({
  page: z.string().optional(),
  perPage: z.string().optional(),
});

export type GetTeamMembersDtoType = z.infer<typeof GetTeamMembersDto>;

export const GetTeamMembersAdminDto = GetTeamMembersDto.extend({
  search: z.string().optional(),
  isActive: booleanQueryParam,
});

export type GetTeamMembersAdminDtoType = z.infer<typeof GetTeamMembersAdminDto>;
