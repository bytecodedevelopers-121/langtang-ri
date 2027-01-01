import { z } from "zod";
import type { Coupon, CouponValues } from "@/types/coupon";

/** Matches the limits in backend/src/modules/coupon/dto/save-coupon.dto.ts. */
const MAX_PERCENT = 50;
const decimals = "Use at most 2 decimals";
const money = z.number("Enter a number").positive("Must be more than 0").max(99_999_999, "This is too much").multipleOf(0.01, decimals);
const limit = z.number("Enter a number").int("Enter a whole number").min(1, "Must be 1 or more").max(1_000_000, "Must be 1,000,000 or less").nullable();

export const couponSchema = z
  .object({
    code: z.string().trim().toUpperCase().regex(/^[A-Z0-9-]{3,40}$/, "Use 3 to 40 letters, numbers and dashes"),
    name: z.string().trim().min(1, "Enter a name").max(120, "Keep this under 120 characters"),
    type: z.enum(["PERCENT", "FIXED"]),
    value: money,
    maxDiscount: money.nullable(),
    minSubtotal: z.number("Enter a number").min(0, "Must be 0 or more").max(99_999_999, "This is too much").multipleOf(0.01, decimals).nullable(),
    startsOn: z.string(),
    endsOn: z.string(),
    maxUses: limit,
    maxUsesPerCustomer: limit,
    scope: z.enum(["all", "some"]),
    packageIds: z.array(z.string()).max(500, "Choose at most 500 packages"),
    isActive: z.boolean(),
  })
  .superRefine(({ type, value, minSubtotal, startsOn, endsOn, scope, packageIds }, context) => {
    const problem = (path: string, message: string) => context.addIssue({ code: "custom", path: [path], message });
    if (type === "PERCENT" && value > MAX_PERCENT) problem("value", `Must be ${MAX_PERCENT} or less`);
    if (type === "FIXED" && (minSubtotal ?? 0) < value * 2) problem("minSubtotal", `Must be at least ${value * 2}, twice the discount`);
    if (startsOn && endsOn && endsOn < startsOn) problem("endsOn", "Must be on or after the first day");
    if (scope === "some" && packageIds.length === 0) problem("packageIds", "Choose at least one package");
  });

export type CouponFormValues = z.infer<typeof couponSchema>;

export const toFormValues = (coupon?: Coupon): CouponFormValues => ({
  code: coupon?.code ?? "",
  name: coupon?.name ?? "",
  type: coupon?.type ?? "PERCENT",
  value: coupon?.value ?? NaN,
  maxDiscount: coupon?.maxDiscount ?? null,
  minSubtotal: coupon?.minSubtotal || null,
  startsOn: coupon?.startsOn ?? "",
  endsOn: coupon?.endsOn ?? "",
  maxUses: coupon?.maxUses ?? null,
  maxUsesPerCustomer: coupon?.maxUsesPerCustomer ?? null,
  scope: coupon?.packages ? "some" : "all",
  packageIds: coupon?.packages?.map(({ id }) => id) ?? [],
  isActive: coupon?.isActive ?? true,
});

export const toCouponValues = ({ scope, packageIds, maxDiscount, minSubtotal, startsOn, endsOn, ...rest }: CouponFormValues): CouponValues => ({
  ...rest,
  // Typed in before switching to a fixed amount, which has none.
  maxDiscount: rest.type === "PERCENT" ? maxDiscount : null,
  minSubtotal: minSubtotal ?? 0,
  startsOn: startsOn || null,
  endsOn: endsOn || null,
  packageIds: scope === "all" ? null : packageIds,
});
