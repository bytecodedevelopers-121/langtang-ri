import type { BadgeVariant } from "@/components/ui/Badge";

export type CouponState = "active" | "scheduled" | "used-up" | "ended" | "off";

export const COUPON_STATES: Record<CouponState, { label: string; variant: BadgeVariant }> = {
  active: { label: "Active", variant: "green" },
  scheduled: { label: "Not started", variant: "blue" },
  "used-up": { label: "Used up", variant: "yellow" },
  ended: { label: "Ended", variant: "gray" },
  off: { label: "Off", variant: "red" },
};

interface CouponRules {
  code: string;
  /** For staff only. */
  name: string;
  /** Takes off a percentage, or US dollars. */
  type: "PERCENT" | "FIXED";
  value: number;
  /** The most that a percentage takes off. */
  maxDiscount: number | null;
  minSubtotal: number;
  /** YYYY-MM-DD, both included, in Nepal. */
  startsOn: string | null;
  endsOn: string | null;
  /** Null for no limit. */
  maxUses: number | null;
  /** For each email address. */
  maxUsesPerCustomer: number | null;
  isActive: boolean;
}

export interface CouponValues extends CouponRules {
  /** Null for every package. */
  packageIds: string[] | null;
  /** When changing one: what it was changed from, so that nobody overwrites someone else's changes. */
  version?: number;
}

export interface Coupon extends CouponRules {
  id: string;
  /** Null for every package. Empty once the last of them is deleted. */
  packages: { id: string; slug: string; name: string }[] | null;
  state: CouponState;
  /** By bookings that aren't cancelled. */
  usedCount: number;
  /** All bookings made with it, also cancelled ones. */
  bookings: number;
  totalDiscount: number;
  version: number;
  createdAt: string;
  editedAt: string;
  updatedBy: string | null;
}

/** "3 of 10", or just "3" without a limit. */
export const usesOf = ({ usedCount, maxUses }: Pick<Coupon, "usedCount" | "maxUses">) => (maxUses === null ? String(usedCount) : `${usedCount} of ${maxUses}`);
