import { z } from 'zod';

/** The largest group that staff can allow. */
export const GROUP_LIMIT = 50;

/** Marks every entry that repeats an earlier one. */
export const noRepeats =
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
  });

export type SaveBookingOptionsDtoType = z.infer<typeof SaveBookingOptionsDto>;
