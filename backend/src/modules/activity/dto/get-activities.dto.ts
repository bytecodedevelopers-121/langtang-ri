import { z } from 'zod';
import { booleanQueryParam } from '../../../common/dto/zod-helpers';

export const GetActivitiesDto = z.object({
  page: z.string().optional(),
  perPage: z.string().optional(),
});

export type GetActivitiesDtoType = z.infer<typeof GetActivitiesDto>;

export const GetActivitiesAdminDto = GetActivitiesDto.extend({
  search: z.string().optional(),
  isActive: booleanQueryParam,
});

export type GetActivitiesAdminDtoType = z.infer<typeof GetActivitiesAdminDto>;
