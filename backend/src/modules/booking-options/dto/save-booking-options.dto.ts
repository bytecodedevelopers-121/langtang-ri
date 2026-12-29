import { z } from 'zod';

/** The largest group that staff can allow. */
export const GROUP_LIMIT = 50;

/** At most half off, so that a slip such as 55 for 5 can't go live. */
const discount = z.number().positive('Must be more than 0').max(50, 'Must be 50 or less').multipleOf(0.01, 'Use at most 2 decimals');

/** Marks every entry that repeats an earlier one. */
const noRepeats =
  <T>(keyOf: (item: T) => unknown, field: string | null, message: string) =>
  (items: T[], context: z.RefinementCtx) => {
    const seen = new Set<unknown>();
    items.forEach((item, index) => {
      if (seen.has(keyOf(item))) context.addIssue({ code: 'custom', path: field ? [index, field] : [index], message });
      seen.add(keyOf(item));
    });
  };

export const SaveBookingOptionsDto = z
  .object({
    /** The version this was changed from; 0 before the first save. */
    version: z.number().int().min(0),
    isOpen: z.boolean(),
    maxTravelers: z.number().int().min(1).max(GROUP_LIMIT),
    deposits: z
      .array(z.number().int().min(1).max(99))
      .max(3)
      .superRefine(noRepeats((percent) => percent, null, 'This deposit is already in the list')),
    cardFeePercent: z.number().min(0).max(10).multipleOf(0.01),
    addOns: z
      .array(
        z.object({
          /** Left out for a new one. */
          id: z.string().max(50).optional(),
          name: z.string().trim().min(1).max(120),
          description: z.string().trim().max(300),
          price: z.number().positive().max(100_000).multipleOf(0.01),
          perPerson: z.boolean(),
        }),
      )
      .max(20)
      .superRefine(noRepeats(({ name }) => name.toLowerCase(), 'name', 'This add-on is already in the list')),
    groupDiscounts: z
      .array(z.object({ minTravelers: z.number().int().min(2), percent: discount }))
      .max(10)
      .superRefine(noRepeats(({ minTravelers }) => minTravelers, 'minTravelers', 'This group size is already in the list')),
    promoCodes: z
      .array(z.object({ code: z.string().trim().toUpperCase().regex(/^[A-Z0-9-]{3,40}$/), percent: discount }))
      .max(50)
      .superRefine(noRepeats(({ code }) => code, 'code', 'This code is already in the list')),
  })
  .superRefine(({ groupDiscounts, maxTravelers }, context) => {
    groupDiscounts.forEach(({ minTravelers }, index) => {
      if (minTravelers > maxTravelers) {
        context.addIssue({ code: 'custom', path: ['groupDiscounts', index, 'minTravelers'], message: `The largest group is ${maxTravelers}` });
      }
    });
  });

export type SaveBookingOptionsDtoType = z.infer<typeof SaveBookingOptionsDto>;
