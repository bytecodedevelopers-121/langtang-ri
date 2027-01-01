import type { Coupon } from '@prisma/client';

/** Today's date in Nepal, as the database keeps dates: midnight UTC. */
export const todayInNepal = (now = new Date()) => new Date(now.toLocaleDateString('en-CA', { timeZone: 'Asia/Kathmandu' }));

type Rules = Pick<Coupon, 'isActive' | 'startsOn' | 'endsOn' | 'maxUses' | 'usedCount'>;

export const COUPON_STATES = ['off', 'scheduled', 'ended', 'used-up', 'active'] as const;
export type CouponState = (typeof COUPON_STATES)[number];

/** The same as `stateFilter` in the repository. */
export function couponState({ isActive, startsOn, endsOn, maxUses, usedCount }: Rules, today = todayInNepal()): CouponState {
  if (!isActive) return 'off';
  if (startsOn && startsOn > today) return 'scheduled';
  if (endsOn && endsOn < today) return 'ended';
  if (maxUses !== null && usedCount >= maxUses) return 'used-up';
  return 'active';
}

export const UNKNOWN_CODE = 'That code isn’t valid.';
export const USED_UP = 'That code has been used up.';

interface CouponWithPackages extends Rules {
  allPackages: boolean;
  packages: { slug: string }[];
}

/** Why a traveller can't use it, in words for them. A code that is off or still to come looks like one that doesn't exist. */
export function couponProblem(coupon: CouponWithPackages | null, packageSlug?: string): string | null {
  if (!coupon) return UNKNOWN_CODE;
  const state = couponState(coupon);
  if (state === 'off' || state === 'scheduled') return UNKNOWN_CODE;
  if (state === 'ended') return 'That code has expired.';
  if (state === 'used-up') return USED_UP;
  if (packageSlug && !coupon.allPackages && !coupon.packages.some(({ slug }) => slug === packageSlug)) return 'That code isn’t for this trip.';
  return null;
}
