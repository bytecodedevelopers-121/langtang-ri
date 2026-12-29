import type { AddOn, GroupDiscount } from '../booking-options/types';
import type { GroupPrice } from '../package/dto';

interface QuoteInput {
  /** Per person on the chosen date, before any group discount. */
  price: number;
  /** The package's own, smallest group first. When it has any, they are used instead of `price` and `groupDiscounts`. */
  groupPrices: GroupPrice[];
  travelers: number;
  /** Smallest group first. */
  groupDiscounts: GroupDiscount[];
  addOns: Pick<AddOn, 'price' | 'perPerson'>[];
  promoPercent: number;
  /** Null to pay in full. */
  depositPercent: number | null;
  cardFeePercent: number;
}

const toCents = (amount: number) => Math.round(amount * 100) / 100;
const percentOf = (amount: number, percent: number) => (amount * percent) / 100;

/** The row for this many people; a group larger than the last row pays the last row's price. Null below the first. */
function groupPriceFor(groupPrices: GroupPrice[], travelers: number): number | null {
  const row = groupPrices.filter(({ minPeople }) => travelers >= minPeople).at(-1);
  return row ? (row.offerPrice ?? row.price) : null;
}

/** The same sums as frontend/src/features/bookings/lib/quote.ts. Deposits and card fees are whole dollars. */
export function quoteBooking({ price, groupPrices, travelers, groupDiscounts, addOns, promoPercent, depositPercent, cardFeePercent }: QuoteInput) {
  const groupPercent = groupDiscounts.filter(({ minTravelers }) => travelers >= minTravelers).at(-1)?.percent ?? 0;
  const rate = groupPrices.length > 0 ? (groupPriceFor(groupPrices, travelers) ?? price) : toCents(price - percentOf(price, groupPercent));
  const addOnsTotal = addOns.reduce((sum, addOn) => sum + addOn.price * (addOn.perPerson ? travelers : 1), 0);
  const subtotal = toCents(rate * travelers) + addOnsTotal;
  const total = toCents(subtotal - toCents(percentOf(subtotal, promoPercent)));
  const payNow = depositPercent === null ? total : Math.round(percentOf(total, depositPercent));
  return { rate, total, payNow, cardFee: Math.round(percentOf(payNow, cardFeePercent)) };
}
