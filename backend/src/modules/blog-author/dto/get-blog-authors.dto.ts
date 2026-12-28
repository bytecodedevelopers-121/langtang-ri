import { z } from 'zod';
import { booleanQueryParam } from '../../../common/dto/zod-helpers';

export const GetBlogAuthorsDto = z.object({
  page: z.string().optional(),
  perPage: z.string().optional(),
  search: z.string().optional(),
  isActive: booleanQueryParam,
});

export type GetBlogAuthorsDtoType = z.infer<typeof GetBlogAuthorsDto>;
