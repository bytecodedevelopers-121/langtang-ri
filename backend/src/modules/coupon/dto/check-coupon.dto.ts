import { z } from 'zod';

export const CheckCouponDto = z.object({
  code: z.string().trim().min(1).max(40),
  /** The trip being booked. Optional, for pages that were opened before the website sent it. */
  packageSlug: z.string().min(1).max(255).optional(),
});

export type CheckCouponDtoType = z.infer<typeof CheckCouponDto>;
