import type { GroupPrice, PackageDeparture } from "@/features/packages/types/package-details.types";
import type { BookingOptions, PaymentChoice } from "../types/booking.types";

interface QuoteInput {
  price: number;
  /** From `groupPricesOn`. */
  groupPrices: GroupPrice[];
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

/** A departure with its own price costs that, whatever the size of the group. */
export function groupPricesOn(date: string, groupPrices: GroupPrice[], departures: Pick<PackageDeparture, "startDate" | "hasOwnPrice">[]): GroupPrice[] {
  return departures.some(({ startDate, hasOwnPrice }) => startDate === date && hasOwnPrice) ? [] : groupPrices;
}

export const priceNow = ({ price, offerPrice }: GroupPrice): number => offerPrice ?? price;

/** The row for this many people. A group larger than the last row pays the last row's price. */
export const groupPriceFor = (groupPrices: GroupPrice[], travelers: number): GroupPrice | undefined => groupPrices.findLast(({ minPeople }) => travelers >= minPeople);

/** The price per person: the package's own group price or, if it has none, the price after any group discount. */
export function groupRate(price: number, travelers: number, { groupDiscounts }: BookingOptions, groupPrices: GroupPrice[]): number {
  if (groupPrices.length > 0) {
    const row = groupPriceFor(groupPrices, travelers);
    return row ? priceNow(row) : price;
  }
  const percent = groupDiscounts.findLast(({ minTravelers }) => travelers >= minTravelers)?.percent ?? 0;
  return toCents(price - percentOf(price, percent));
}

export interface GroupRate {
  /** e.g. "2–3 travelers" */
  size: string;
  from: number;
  to: number;
  rate: number;
}

/** The price per person for each size of group that can book. Empty when all pay the same. */
export function groupRates(price: number, options: BookingOptions, groupPrices: GroupPrice[]): GroupRate[] {
  const steps = groupPrices.length > 0 ? groupPrices.map(({ minPeople }) => minPeople) : options.groupDiscounts.map(({ minTravelers }) => minTravelers);
  if (steps.length === 0) return [];
  const sizes = [...new Set([1, ...steps])].filter((size) => size <= options.maxTravelers);
  return sizes.map((from, index) => {
    const to = (sizes[index + 1] ?? options.maxTravelers + 1) - 1;
    return { size: `${from === to ? from : `${from}–${to}`} ${to === 1 ? "traveler" : "travelers"}`, from, to, rate: groupRate(price, from, options, groupPrices) };
  });
}

/** The lowest price per person anyone can book at, for "Starts from". */
export function lowestRate(packagePrice: number, departures: PackageDeparture[], groupPrices: GroupPrice[], options: BookingOptions): number {
  const open = departures.filter(({ spotsLeft }) => spotsLeft > 0).map(({ price }) => price);
  return Math.min(packagePrice, ...open, ...groupRates(packagePrice, options, groupPrices).map(({ rate }) => rate));
}

/** Every figure in the booking summary: the same sums as backend/src/modules/booking/booking-quote.ts, which has the last word. Deposits and card fees are whole dollars. */
export function quote({ price, groupPrices, travelers, addOnIds, promoPercent, payment, options }: QuoteInput) {
  const rate = groupRate(price, travelers, options, groupPrices);
  const packageSubtotal = toCents(rate * travelers);
  const addOnsSubtotal = options.addOns
    .filter(({ id }) => addOnIds.includes(id))
    .reduce((sum, addOn) => sum + addOn.price * (addOn.perPerson ? travelers : 1), 0);
  const promoDiscount = toCents(percentOf(packageSubtotal + addOnsSubtotal, promoPercent));
  const total = toCents(packageSubtotal + addOnsSubtotal - promoDiscount);
  const payNow = payment === null ? total : Math.round(percentOf(total, payment));
  const cardFee = Math.round(percentOf(payNow, options.cardFeePercent));
  return { rate, packageSubtotal, addOnsSubtotal, promoDiscount, total, payNow, cardFee, dueNow: toCents(payNow + cardFee), balance: toCents(total - payNow) };
}
