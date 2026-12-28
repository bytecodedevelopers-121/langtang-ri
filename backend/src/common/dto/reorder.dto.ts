import { z } from 'zod';

/** Every id in its new order. Used by each list that staff can drag into order. */
export const ReorderDto = z.object({
  ids: z
    .array(z.string().min(1).max(50))
    .min(1)
    .max(1000)
    .refine((ids) => new Set(ids).size === ids.length, 'Each item can appear only once'),
});
