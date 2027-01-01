import type { GroupPrice, PackageDeparture, PackageExtra } from "@/features/packages/types/package-details.types";
import type { BookingOptions, PaymentChoice, PromoCode } from "../types/booking.types";

interface QuoteInput {
  price: number;
  /** From `groupPricesOn`. */
  groupPrices: GroupPrice[];
  travelers: number;
  /** The package's own, and which of them are ticked. */
  extras: PackageExtra[];
  addOnIds: string[];
  promo: PromoCode | null;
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

/** The price per person: the package's group price or, if it has none for this many people, `price`. */
export function groupRate(price: number, travelers: number, groupPrices: GroupPrice[]): number {
  const row = groupPriceFor(groupPrices, travelers);
  return row ? priceNow(row) : price;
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
  if (groupPrices.length === 0) return [];
  const sizes = [...new Set([1, ...groupPrices.map(({ minPeople }) => minPeople)])].filter((size) => size <= options.maxTravelers);
  return sizes.map((from, index) => {
    const to = (sizes[index + 1] ?? options.maxTravelers + 1) - 1;
    return { size: `${from === to ? from : `${from}–${to}`} ${to === 1 ? "traveler" : "travelers"}`, from, to, rate: groupRate(price, from, groupPrices) };
  });
}

/** The size of group that pays the least per person. Undefined when a bigger group pays no less than one traveler. */
export function bestGroupRate(price: number, options: BookingOptions, groupPrices: GroupPrice[]): GroupRate | undefined {
  const rates = groupRates(price, options, groupPrices);
  const lowest = Math.min(...rates.map(({ rate }) => rate));
  return rates[0] && lowest < rates[0].rate ? rates.find(({ rate }) => rate === lowest) : undefined;
}

/** The lowest price per person anyone can book at, for "Starts from". */
export function lowestRate(packagePrice: number, departures: PackageDeparture[], groupPrices: GroupPrice[], options: BookingOptions): number {
  const open = departures.filter(({ spotsLeft }) => spotsLeft > 0).map(({ price }) => price);
  return Math.min(packagePrice, ...open, ...groupRates(packagePrice, options, groupPrices).map(({ rate }) => rate));
}

/** How many times an add-on is charged: for each traveler, for each room they share, or once. Never more than its limit. */
export function extraQuantity({ chargeBy, peoplePerRoom, maxQuantity }: Pick<PackageExtra, "chargeBy" | "peoplePerRoom" | "maxQuantity">, travelers: number): number {
  const quantity = { PERSON: travelers, ROOM: Math.ceil(travelers / peoplePerRoom), FLAT: 1 }[chargeBy];
  return Math.min(quantity, maxQuantity ?? quantity);
}

/** What goes after its price. */
export const priceUnit = ({ chargeBy }: Pick<PackageExtra, "chargeBy">): string => ({ PERSON: "/ person", ROOM: "/ room", FLAT: "/ booking" })[chargeBy];

/** Never more than the whole price. The same as `couponDiscount` in the API. */
export function promoDiscountOn(promo: PromoCode | null, subtotal: number): number {
  if (!promo || toCents(subtotal) < promo.minSubtotal) return 0;
  const discount = promo.type === "FIXED" ? promo.value : toCents(percentOf(subtotal, promo.value));
  return Math.min(discount, promo.maxDiscount ?? discount, toCents(subtotal));
}

/** Every figure in the booking summary: the same sums as backend/src/modules/booking/booking-quote.ts, which has the last word. Deposits and card fees are whole dollars. */
export function quote({ price, groupPrices, travelers, extras, addOnIds, promo, payment, options }: QuoteInput) {
  const rate = groupRate(price, travelers, groupPrices);
  const packageSubtotal = toCents(rate * travelers);
  const addOns = extras
    .filter(({ id }) => addOnIds.includes(id))
    .map((extra) => ({ id: extra.id, name: extra.name, price: extra.price, quantity: extraQuantity(extra, travelers) }));
  const addOnsSubtotal = addOns.reduce((sum, addOn) => sum + addOn.price * addOn.quantity, 0);
  const promoDiscount = promoDiscountOn(promo, packageSubtotal + addOnsSubtotal);
  const total = toCents(packageSubtotal + addOnsSubtotal - promoDiscount);
  const payNow = payment === null ? total : Math.round(percentOf(total, payment));
  const cardFee = Math.round(percentOf(payNow, options.cardFeePercent));
  return { rate, packageSubtotal, addOns, addOnsSubtotal, promoDiscount, total, payNow, cardFee, dueNow: toCents(payNow + cardFee), balance: toCents(total - payNow) };
}
