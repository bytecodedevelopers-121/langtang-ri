import type { PackageDeparture } from "@/features/packages/types/package-details.types";
import type { BookingOptions, PaymentChoice } from "../types/booking.types";

interface QuoteInput {
  price: number;
  travelers: number;
  addOnIds: string[];
  promoPercent: number;
  payment: PaymentChoice;
  options: BookingOptions;
}

const toCents = (amount: number) => Math.round(amount * 100) / 100;
const percentOf = (amount: number, percent: number) => (amount * percent) / 100;

/** Some fixed departures have their own price; any other date costs the package price. */
export function priceOn(date: string, packagePrice: number, departures: Pick<PackageDeparture, "startDate" | "price">[]): number {
  return departures.find(({ startDate }) => startDate === date)?.price ?? packagePrice;
}

/** The price per person after any group discount. */
export function groupRate(price: number, travelers: number, { groupDiscounts }: BookingOptions): number {
  const percent = groupDiscounts.findLast(({ minTravelers }) => travelers >= minTravelers)?.percent ?? 0;
  return toCents(price - percentOf(price, percent));
}

/** Every figure in the booking summary. Deposits and card fees are whole dollars. */
export function quote({ price, travelers, addOnIds, promoPercent, payment, options }: QuoteInput) {
  const rate = groupRate(price, travelers, options);
  const packageSubtotal = toCents(rate * travelers);
  const addOnsSubtotal = options.addOns
    .filter(({ id }) => addOnIds.includes(id))
    .reduce((sum, addOn) => sum + addOn.price * (addOn.perPerson ? travelers : 1), 0);
  const promoDiscount = toCents(percentOf(packageSubtotal + addOnsSubtotal, promoPercent));
  const total = toCents(packageSubtotal + addOnsSubtotal - promoDiscount);
  const payNow = payment === "full" ? total : Math.round(percentOf(total, options.depositPercent));
  const cardFee = Math.round(percentOf(payNow, options.cardFeePercent));
  return { rate, packageSubtotal, addOnsSubtotal, promoDiscount, total, payNow, cardFee, dueNow: toCents(payNow + cardFee), balance: toCents(total - payNow) };
}
