import type { BookingPayment, Prisma } from '@prisma/client';
import type { PackageExtra } from '../package/dto';

const toCents = (amount: Prisma.Decimal | number) => Math.round(Number(amount) * 100);
const fromCents = (cents: number) => cents / 100;

export const paymentState = (total: number, paid: number) => (paid <= 0 ? 'unpaid' : paid >= total ? 'paid' : 'partial');

/** INV-2026-00042: the year it was issued, then its number. */
export const invoiceNumber = ({ number, createdAt }: { number: number; createdAt: Date }) =>
  `INV-${createdAt.getUTCFullYear()}-${String(number).padStart(5, '0')}`;

interface Charges {
  packageName: string;
  travelers: number;
  rate: Prisma.Decimal;
  total: Prisma.Decimal;
  addOns: Prisma.JsonValue;
  promoCode: string | null;
}

interface BookedAddOn extends Pick<PackageExtra, 'name' | 'price'> {
  chargeBy?: PackageExtra['chargeBy'];
  quantity?: number;
  /** Instead of the two above, on bookings from before packages had their own add-ons. */
  perPerson?: boolean;
}

const travellers = (count: number) => `${count} ${count === 1 ? 'traveller' : 'travellers'}`;

function addOnLine({ name, price, perPerson, chargeBy = perPerson ? 'PERSON' : 'FLAT', quantity }: BookedAddOn, travelers: number) {
  const count = quantity ?? (chargeBy === 'PERSON' ? travelers : 1);
  const units = { PERSON: ` (${travellers(count)})`, ROOM: ` (${count} ${count === 1 ? 'room' : 'rooms'})`, FLAT: '' }[chargeBy];
  return { label: `${name}${units}`, cents: toCents(price) * count };
}

/** What makes up the total, line by line. The lines always add up to it. */
export function chargeLines({ packageName, travelers, rate, total, addOns, promoCode }: Charges) {
  const lines = [
    { label: `${packageName} (${travellers(travelers)})`, cents: toCents(rate) * travelers },
    ...(addOns as unknown as BookedAddOn[]).map((addOn) => addOnLine(addOn, travelers)),
  ];
  const discount = toCents(total) - lines.reduce((sum, { cents }) => sum + cents, 0);
  if (discount !== 0) lines.push({ label: promoCode ? `Discount (${promoCode})` : 'Discount', cents: discount });
  return lines.map(({ label, cents }) => ({ label, amount: fromCents(cents) }));
}

export const METHOD_LABELS: Record<BookingPayment['method'], string> = {
  CASH: 'Cash',
  BANK_TRANSFER: 'Bank transfer',
  CARD: 'Card',
  OTHER: 'Other',
};
