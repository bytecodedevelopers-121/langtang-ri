import { z } from 'zod';
import { booleanQueryParam } from '../../../common/dto/zod-helpers';

export const GetCategoriesDto = z.object({
  page: z.string().optional(),
  perPage: z.string().optional(),
  search: z.string().optional(),
  typeId: z.string().optional(),
  // Pass "root" to list only top-level categories.
  parentId: z.string().optional(),
  isActive: booleanQueryParam,
  includeTrashed: booleanQueryParam,
});

export type GetCategoriesDtoType = z.infer<typeof GetCategoriesDto>;
