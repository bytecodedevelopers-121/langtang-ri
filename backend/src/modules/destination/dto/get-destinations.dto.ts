import { z } from 'zod';
import { booleanQueryParam } from '../../../common/dto/zod-helpers';

export const GetDestinationsDto = z.object({
  page: z.string().optional(),
  perPage: z.string().optional(),
});

export type GetDestinationsDtoType = z.infer<typeof GetDestinationsDto>;

export const GetDestinationsAdminDto = GetDestinationsDto.extend({
  search: z.string().optional(),
  isActive: booleanQueryParam,
});

export type GetDestinationsAdminDtoType = z.infer<typeof GetDestinationsAdminDto>;
