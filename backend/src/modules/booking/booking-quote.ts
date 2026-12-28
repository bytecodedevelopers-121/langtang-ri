import { bookingOptions, type AddOn } from './booking-options';

interface QuoteInput {
  /** Per person on the chosen date, before any group discount. */
  price: number;
  travelers: number;
  addOns: AddOn[];
  promoPercent: number;
  paymentChoice: 'DEPOSIT' | 'FULL';
}

const toCents = (amount: number) => Math.round(amount * 100) / 100;
const percentOf = (amount: number, percent: number) => (amount * percent) / 100;

/** The same sums as frontend/src/features/bookings/lib/quote.ts. Deposits and card fees are whole dollars. */
export function quoteBooking({ price, travelers, addOns, promoPercent, paymentChoice }: QuoteInput) {
  const groupPercent = bookingOptions.groupDiscounts.filter(({ minTravelers }) => travelers >= minTravelers).at(-1)?.percent ?? 0;
  const rate = toCents(price - percentOf(price, groupPercent));
  const addOnsTotal = addOns.reduce((sum, addOn) => sum + addOn.price * (addOn.perPerson ? travelers : 1), 0);
  const subtotal = toCents(rate * travelers) + addOnsTotal;
  const total = toCents(subtotal - toCents(percentOf(subtotal, promoPercent)));
  const payNow = paymentChoice === 'FULL' ? total : Math.round(percentOf(total, bookingOptions.depositPercent));
  return { rate, total, payNow, cardFee: Math.round(percentOf(payNow, bookingOptions.cardFeePercent)) };
}
