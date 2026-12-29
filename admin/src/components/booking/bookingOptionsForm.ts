import { z } from "zod";
import type { BookingOptions, BookingOptionsChanges } from "@/types/bookingOptions";

/** Matches the limits in backend/src/modules/booking-options/dto/save-booking-options.dto.ts. */
const wholeNumber = z.number("Enter a number").int("Enter a whole number");
const discount = z.number("Enter a number").positive("Must be more than 0").max(50, "Must be 50 or less").multipleOf(0.01, "Use at most 2 decimals");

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
    addOns: z
      .array(
        z.object({
          addOnId: z.string().optional(),
          name: z.string().trim().min(1, "Enter a name").max(120, "Keep it under 120 characters"),
          description: z.string().trim().max(300, "Keep it under 300 characters"),
          price: z.number("Enter a price").positive("Must be more than 0").max(100_000, "Must be 100,000 or less").multipleOf(0.01, "Use at most 2 decimals"),
          perPerson: z.boolean(),
        }),
      )
      .max(20, "Use at most 20 add-ons")
      .superRefine(noRepeats("name", "This add-on is already in the list")),
    groupDiscounts: z
      .array(z.object({ minTravelers: wholeNumber.min(2, "Must be 2 or more"), percent: discount }))
      .max(10, "Use at most 10 group discounts")
      .superRefine(noRepeats("minTravelers", "This group size is already in the list")),
    promoCodes: z
      .array(z.object({ code: z.string().trim().regex(/^[A-Za-z0-9-]{3,40}$/, "Use 3 to 40 letters, numbers and dashes"), percent: discount }))
      .max(50, "Use at most 50 promo codes")
      .superRefine(noRepeats("code", "This code is already in the list")),
  })
  .superRefine(({ groupDiscounts, maxTravelers }, context) => {
    groupDiscounts.forEach(({ minTravelers }, index) => {
      if (minTravelers > maxTravelers) context.addIssue({ code: "custom", path: ["groupDiscounts", index, "minTravelers"], message: `Your largest group is ${maxTravelers}` });
    });
  });

export type BookingOptionsValues = z.infer<typeof bookingOptionsSchema>;

export const toValues = ({ isOpen, maxTravelers, deposits, cardFeePercent, addOns, groupDiscounts, promoCodes }: BookingOptions): BookingOptionsValues => ({
  isOpen,
  maxTravelers,
  cardFeePercent,
  groupDiscounts,
  promoCodes,
  deposits: deposits.map((percent) => ({ percent })),
  // The form library uses `id` for its own row keys.
  addOns: addOns.map(({ id, ...addOn }) => ({ ...addOn, addOnId: id })),
});

export const toChanges = ({ deposits, addOns, ...rest }: BookingOptionsValues): BookingOptionsChanges => ({
  ...rest,
  deposits: deposits.map(({ percent }) => percent),
  addOns: addOns.map(({ addOnId, ...addOn }) => ({ ...addOn, id: addOnId })),
});
