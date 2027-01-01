import { ChevronDown } from "lucide-react";
import Image from "next/image";
import { groupRates, type quote } from "@/features/bookings/lib/quote";
import type { BookingOptions, PaymentChoice } from "@/features/bookings/types/booking.types";
import type { GroupPrice } from "@/features/packages/types/package-details.types";
import type { TravelPackage } from "@/features/packages/types/package.types";
import { formatDate, formatUsd } from "@/lib/format";

interface BookingSummaryProps {
  item: TravelPackage;
  /** Per person on the chosen date, without group prices. */
  price: number;
  groupPrices: GroupPrice[];
  /** e.g. "11 Days · Max Alt. 3,860m · Moderate" */
  facts: string;
  isPrivate: boolean;
  date: string;
  travelers: number;
  payment: PaymentChoice;
  options: BookingOptions;
  totals: ReturnType<typeof quote>;
}

export function BookingSummary({ item, price, groupPrices, facts, isPrivate, date, travelers, payment, options, totals }: BookingSummaryProps) {
  const rows: [string, string][] = [
    ["Kind of Trip", isPrivate ? "Private trip" : "Group departure"],
    ["Trip Start Date", date ? formatDate(date) : "Not chosen yet"],
    ["Travelers & Rate", `${travelers} × ${formatUsd(totals.rate)}`],
    ["Package Subtotal", formatUsd(totals.packageSubtotal)],
    ...totals.addOns.map(({ name, price, quantity }): [string, string] => [quantity > 1 ? `${name} × ${quantity}` : name, formatUsd(price * quantity)]),
    ...(totals.promoDiscount > 0 ? ([["Promo Discount", `− ${formatUsd(totals.promoDiscount)}`]] satisfies [string, string][]) : []),
  ];

  const groups = groupRates(price, options, groupPrices);

  return (
    <section aria-label="Your trip" className="overflow-hidden rounded-xl border border-line bg-white">
      <div className="flex items-center gap-4 border-b border-line bg-blush p-4 sm:p-6">
        <div className="relative size-20 shrink-0 overflow-hidden rounded-[10px] border border-[#e4d9d5] bg-line">
          {item.image && <Image src={item.image} alt="" fill sizes="80px" className="object-cover" />}
        </div>
        <div className="min-w-0">
          <p className="text-xs text-brand">Your Trip Detail</p>
          <h2 className="mt-1 text-lg leading-snug font-bold break-words text-ink">{item.name}</h2>
          <p className="mt-1 text-sm">{facts}</p>
        </div>
      </div>

      {groups.length > 0 && <details className="group border-b border-line">
        <summary className="flex cursor-pointer list-none items-center justify-between px-4 py-[18px] text-sm text-[#b45309] sm:px-6 [&::-webkit-details-marker]:hidden">
          View Price by Group Size
          <ChevronDown aria-hidden="true" className="size-4 text-body transition-transform group-open:rotate-180" />
        </summary>
        <ul className="space-y-2 px-4 pb-5 text-sm sm:px-6">
          {groups.map(({ size, rate }) => (
            <li key={size} className="flex justify-between gap-4">
              <span>{size}</span>
              <strong className="text-ink">{formatUsd(rate)} / person</strong>
            </li>
          ))}
        </ul>
      </details>}

      <div className="p-4 sm:p-6">
        <dl className="text-sm">
          {rows.map(([label, value]) => (
            <div key={label} className="flex justify-between gap-4 pb-3.5">
              <dt className="text-muted">{label}</dt>
              <dd className="text-right font-bold text-ink">{value}</dd>
            </div>
          ))}
          <div className="flex justify-between gap-4 border-t border-line pt-4 text-lg font-bold text-ink">
            <dt>Total Trip Price</dt>
            <dd>{formatUsd(totals.total)}</dd>
          </div>
        </dl>
        <dl className="mt-4 rounded-[10px] border border-[#e4d9d5] bg-blush p-4 text-sm">
          <div className="flex justify-between gap-4">
            <dt>{payment === null ? "Full Payment" : `${payment}% Deposit`}</dt>
            <dd className="font-bold text-ink">{formatUsd(totals.payNow)}</dd>
          </div>
          {options.cardFeePercent > 0 && (
            <div className="mt-3 flex justify-between gap-4">
              <dt>Card Processing Fee ({options.cardFeePercent}%)</dt>
              <dd className="font-bold text-ink">{formatUsd(totals.cardFee)}</dd>
            </div>
          )}
          <div className="mt-3.5 flex items-center justify-between gap-4 border-t border-[#e4d9d5] pt-3 text-brand">
            <dt className="text-lg font-bold">Due to Confirm</dt>
            <dd className="font-serif text-2xl font-bold">{formatUsd(totals.dueNow)}</dd>
          </div>
        </dl>
        {totals.balance > 0 && (
          <div className="mt-4 flex justify-between gap-4 text-sm">
            <p><strong className="block text-ink">Balance Due in Kathmandu</strong><span className="mt-1 block">Payable on arrival before trek start</span></p>
            <p className="text-lg font-bold text-[#b45309]">{formatUsd(totals.balance)}</p>
          </div>
        )}
      </div>
    </section>
  );
}
