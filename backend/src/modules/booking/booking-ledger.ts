import type { BookingPayment, Prisma } from '@prisma/client';
import type { AddOn } from '../booking-options/types';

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

/** What makes up the total, line by line. The lines always add up to it. */
export function chargeLines({ packageName, travelers, rate, total, addOns, promoCode }: Charges) {
  const people = `${travelers} ${travelers === 1 ? 'traveller' : 'travellers'}`;
  const lines = [
    { label: `${packageName} (${people})`, cents: toCents(rate) * travelers },
    ...(addOns as unknown as AddOn[]).map(({ name, price, perPerson }) => ({
      label: perPerson ? `${name} (${people})` : name,
      cents: toCents(price) * (perPerson ? travelers : 1),
    })),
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
