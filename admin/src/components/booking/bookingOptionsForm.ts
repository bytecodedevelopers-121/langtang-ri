import { z } from "zod";
import type { BookingOptions, BookingOptionsChanges } from "@/types/bookingOptions";

/** Matches the limits in backend/src/modules/booking-options/dto/save-booking-options.dto.ts. */
const wholeNumber = z.number("Enter a number").int("Enter a whole number");

/** Marks every row whose `field` repeats an earlier one. */
const noRepeats =
  <F extends string>(field: F, message: string) =>
  (rows: Record<F, string | number>[], context: z.RefinementCtx) => {
    const seen = new Set<string>();
    rows.forEach((row, index) => {
      const value = String(row[field]).trim().toLowerCase();
      if (value && value !== "nan" && seen.has(value)) context.addIssue({ code: "custom", path: [index, field], message });
      seen.add(value);
    });
  };

export const bookingOptionsSchema = z
  .object({
    isOpen: z.boolean(),
    maxTravelers: wholeNumber.min(1, "Must be 1 or more").max(50, "Must be 50 or less"),
    deposits: z
      .array(z.object({ percent: wholeNumber.min(1, "Must be 1 or more").max(99, "Must be 99 or less") }))
      .max(3, "Use at most 3 deposits")
      .superRefine(noRepeats("percent", "This deposit is already in the list")),
    cardFeePercent: z.number("Enter a number, or 0 for no fee").min(0, "Must be 0 or more").max(10, "Must be 10 or less").multipleOf(0.01, "Use at most 2 decimals"),
  });

export type BookingOptionsValues = z.infer<typeof bookingOptionsSchema>;

export const toValues = ({ isOpen, maxTravelers, deposits, cardFeePercent }: BookingOptions): BookingOptionsValues => ({
  isOpen,
  maxTravelers,
  cardFeePercent,
  deposits: deposits.map((percent) => ({ percent })),
});

export const toChanges = ({ deposits, ...rest }: BookingOptionsValues): BookingOptionsChanges => ({
  ...rest,
  deposits: deposits.map(({ percent }) => percent),
});
