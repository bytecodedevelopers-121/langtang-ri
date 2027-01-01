import { z } from 'zod';
import { COUPON_STATES } from '../coupon-rules';

export const GetCouponsDto = z.object({
  page: z.string().optional(),
  perPage: z.string().optional(),
  /** Code or name. */
  search: z.string().trim().max(200).optional(),
  state: z.enum(COUPON_STATES).optional(),
});

export type GetCouponsDtoType = z.infer<typeof GetCouponsDto>;
