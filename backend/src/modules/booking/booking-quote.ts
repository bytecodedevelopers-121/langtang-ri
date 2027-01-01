import type { GroupPrice, PackageExtra } from '../package/dto';

/** What a coupon takes off: a percentage, if need be up to an amount, or US dollars. */
export interface CouponTerms {
  type: 'PERCENT' | 'FIXED';
  value: number;
  maxDiscount: number | null;
  /** Below this, before the discount, it takes off nothing. */
  minSubtotal: number;
}

interface QuoteInput {
  /** Per person on the chosen date, without group prices. */
  price: number;
  /** The package's own, smallest group first. When it has any, they are used instead of `price`. */
  groupPrices: GroupPrice[];
  travelers: number;
  /** With how many of each are paid for, from `extraQuantity`. */
  addOns: { price: number; quantity: number }[];
  coupon: CouponTerms | null;
  /** Null to pay in full. */
  depositPercent: number | null;
  cardFeePercent: number;
}

const toCents = (amount: number) => Math.round(amount * 100) / 100;
const percentOf = (amount: number, percent: number) => (amount * percent) / 100;

/** The row for this many people; a group larger than the last row pays the last row's price. Null below the first, or without rows. */
function groupPriceFor(groupPrices: GroupPrice[], travelers: number): number | null {
  const row = groupPrices.filter(({ minPeople }) => travelers >= minPeople).at(-1);
  return row ? (row.offerPrice ?? row.price) : null;
}

/** How many times an add-on is charged: for each traveller, for each room they share, or once. Never more than its limit. */
export function extraQuantity({ chargeBy, peoplePerRoom, maxQuantity }: Pick<PackageExtra, 'chargeBy' | 'peoplePerRoom' | 'maxQuantity'>, travelers: number): number {
  const quantity = { PERSON: travelers, ROOM: Math.ceil(travelers / peoplePerRoom), FLAT: 1 }[chargeBy];
  return Math.min(quantity, maxQuantity ?? quantity);
}

/** Never more than the whole price. */
export function couponDiscount(coupon: CouponTerms | null, subtotal: number): number {
  if (!coupon || toCents(subtotal) < coupon.minSubtotal) return 0;
  const discount = coupon.type === 'FIXED' ? coupon.value : toCents(percentOf(subtotal, coupon.value));
  return Math.min(discount, coupon.maxDiscount ?? discount, toCents(subtotal));
}

/** The same sums as frontend/src/features/bookings/lib/quote.ts. Deposits and card fees are whole dollars. */
export function quoteBooking({ price, groupPrices, travelers, addOns, coupon, depositPercent, cardFeePercent }: QuoteInput) {
  const rate = groupPriceFor(groupPrices, travelers) ?? price;
  const addOnsTotal = addOns.reduce((sum, addOn) => sum + addOn.price * addOn.quantity, 0);
  const subtotal = toCents(rate * travelers) + addOnsTotal;
  const discount = couponDiscount(coupon, subtotal);
  const total = toCents(subtotal - discount);
  const payNow = depositPercent === null ? total : Math.round(percentOf(total, depositPercent));
  return { rate, discount, total, payNow, cardFee: Math.round(percentOf(payNow, cardFeePercent)) };
}
