import { z } from 'zod';

export const GetContactMessagesDto = z.object({
  page: z.string().optional(),
  perPage: z.string().optional(),
  search: z.string().optional(),
  // Not z.coerce.boolean(): that turns the query string "false" into true, so the Unread filter returned read messages.
  isRead: z.enum(['true', 'false']).transform((v) => v === 'true').optional(),
  type: z.string().trim().min(1).optional(),
});

export type GetContactMessagesDtoType = z.infer<typeof GetContactMessagesDto>;
