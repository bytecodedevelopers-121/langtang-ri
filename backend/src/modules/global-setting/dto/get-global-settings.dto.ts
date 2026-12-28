import { z } from 'zod';
import { booleanQueryParam } from '../../../common/dto/zod-helpers';

export const GetGlobalSettingsDto = z.object({
  page: z.string().optional(),
  perPage: z.string().optional(),
  search: z.string().optional(),
  categoryId: z.string().optional(),
  keyGroup: z.string().optional(),
  isActive: booleanQueryParam,
});

export type GetGlobalSettingsDtoType = z.infer<typeof GetGlobalSettingsDto>;
