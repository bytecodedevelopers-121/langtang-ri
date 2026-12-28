import { z } from 'zod';
import { booleanQueryParam } from '../../../common/dto/zod-helpers';

export const GetPackagesDto = z.object({
  page: z.string().optional(),
  perPage: z.string().optional(),
});

export type GetPackagesDtoType = z.infer<typeof GetPackagesDto>;

export const GetPackagesAdminDto = GetPackagesDto.extend({
  search: z.string().optional(),
  isActive: booleanQueryParam,
  destinationId: z.string().optional(),
  activityId: z.string().optional(),
});

export type GetPackagesAdminDtoType = z.infer<typeof GetPackagesAdminDto>;
