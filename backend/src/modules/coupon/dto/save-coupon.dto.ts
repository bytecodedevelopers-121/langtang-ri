import { CouponType } from '@prisma/client';
import { z } from 'zod';

const money = z.number().positive('Must be more than 0').max(99_999_999).multipleOf(0.01, 'Use at most 2 decimals');
const limit = z.number().int().min(1, 'Must be 1 or more').max(1_000_000);

/** At most half off, so that a slip such as 55 for 5 can't go live. */
const MAX_PERCENT = 50;

const fields = z.object({
  code: z.string().trim().toUpperCase().regex(/^[A-Z0-9-]{3,40}$/, 'Use 3 to 40 letters, numbers and dashes'),
  /** For staff only. */
  name: z.string().trim().min(1).max(120),
  type: z.enum(CouponType),
  value: money,
  maxDiscount: money.nullable().default(null),
  minSubtotal: z.number().min(0).max(99_999_999).multipleOf(0.01, 'Use at most 2 decimals').default(0),
  /** Both days included, in Nepal. */
  startsOn: z.iso.date().nullable().default(null),
  endsOn: z.iso.date().nullable().default(null),
  maxUses: limit.nullable().default(null),
  maxUsesPerCustomer: limit.nullable().default(null),
  /** Null for every package, also ones added later. */
  packageIds: z.array(z.string().min(1).max(50)).min(1, 'Choose at least one package').max(500).transform((ids) => [...new Set(ids)]).nullable().default(null),
  isActive: z.boolean(),
});

function checkTogether({ type, value, maxDiscount, minSubtotal, startsOn, endsOn }: z.infer<typeof fields>, context: z.RefinementCtx) {
  const problem = (path: string, message: string) => context.addIssue({ code: 'custom', path: [path], message });
  if (type === 'PERCENT' && value > MAX_PERCENT) problem('value', `Must be ${MAX_PERCENT} or less`);
  if (type === 'FIXED' && minSubtotal < value * 2) problem('minSubtotal', 'Must be at least twice the discount');
  if (type === 'FIXED' && maxDiscount !== null) problem('maxDiscount', 'Only for a percentage');
  if (startsOn && endsOn && endsOn < startsOn) problem('endsOn', 'Must be on or after the first day');
}

export const CreateCouponDto = fields.superRefine(checkTogether);
export type CreateCouponDtoType = z.infer<typeof CreateCouponDto>;

/** Everything is sent each time, with the version it was changed from. */
export const UpdateCouponDto = fields.extend({ version: z.number().int().min(1) }).superRefine(checkTogether);
export type UpdateCouponDtoType = z.infer<typeof UpdateCouponDto>;
