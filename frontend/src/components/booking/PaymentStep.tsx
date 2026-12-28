import { Lock, ShieldCheck } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { routes } from "@/config/routes";
import type { BookingOptions, PaymentChoice } from "@/features/bookings/types/booking.types";
import { formatUsd } from "@/lib/format";
import { BookingStep } from "./BookingStep";
import { TextInput } from "./fields";

interface PaymentStepProps {
  options: BookingOptions;
  payment: PaymentChoice;
  onPayment: (payment: PaymentChoice) => void;
  promoPercent: number;
  onPromo: (code: string | null) => void;
  dueNow: number;
  isSending: boolean;
}

export function PaymentStep({ options, payment, onPayment, promoPercent, onPromo, dueNow, isSending }: PaymentStepProps) {
  const [code, setCode] = useState("");
  const [isUnknown, setIsUnknown] = useState(false);
  const { depositPercent } = options;

  const applyCode = () => {
    const promo = options.promoCodes.find((item) => item.code === code.trim().toUpperCase());
    onPromo(promo?.code ?? null);
    setIsUnknown(!promo && code.trim() !== "");
  };

  const choices = [
    { value: "deposit" as const, title: `${depositPercent}% Deposit Payment`, text: `Pay ${depositPercent}% now; pay the remaining ${100 - depositPercent}% in Kathmandu upon arrival.`, note: "Non-Refundable" },
    { value: "full" as const, title: "Full Payment (100%)", text: "Settle 100% of the trip balance online in one step." },
  ];

  return (
    <BookingStep number={4} title="Payment Option & Confirmation" description={`Reserve your spot with a ${depositPercent}% deposit or pay in full`}>
      <fieldset className="grid gap-4 pt-2 sm:grid-cols-2">
        <legend className="sr-only">How much to pay now</legend>
        {choices.map(({ value, title, text, note }) => (
          <label key={value} className="flex cursor-pointer gap-2 rounded-2xl border-2 border-line bg-blush p-4 text-sm leading-6 has-checked:border-brand has-checked:bg-white">
            <input type="radio" name="payment" value={value} checked={payment === value} onChange={() => onPayment(value)} className="mt-1 size-4 shrink-0 accent-brand" />
            <span>
              <strong className="block text-ink">{title}</strong>
              <span className="text-muted">{text}</span> {note && <span className="text-xs text-muted">{note}</span>}
            </span>
          </label>
        ))}
      </fieldset>

      <div className="mt-7 border-b border-line pb-6">
        <label htmlFor="promo" className="mb-2 block text-sm font-bold text-ink">Have a Promo or Coupon Code?</label>
        <div className="flex flex-wrap gap-2">
          <TextInput
            id="promo"
            value={code}
            maxLength={40}
            autoComplete="off"
            placeholder="Enter your code"
            aria-describedby="promo-result"
            onChange={(event) => setCode(event.target.value)}
            onKeyDown={(event) => {
              // Enter applies the code instead of sending the whole form.
              if (event.key !== "Enter") return;
              event.preventDefault();
              applyCode();
            }}
            className="min-w-0 flex-1 basis-40 uppercase placeholder:normal-case"
          />
          <button type="button" onClick={applyCode} className="h-[50px] rounded-full border border-amber bg-[#fff0de] px-6 text-sm font-bold text-[#b45309] hover:bg-amber hover:text-white">Apply Code</button>
        </div>
        <p id="promo-result" role="status" className="text-sm">
          {promoPercent > 0 && <span className="mt-2 block text-[#2e7d32]">{promoPercent}% discount applied.</span>}
          {isUnknown && <span className="mt-2 block text-brand">That code isn’t valid.</span>}
        </p>
      </div>

      <label className="mt-3 flex cursor-pointer items-start gap-2 text-xs leading-[18px]">
        <input type="checkbox" name="terms" required className="mt-0.5 size-4 shrink-0 accent-brand" />
        <span>
          I accept the <Link href={routes.terms} target="_blank" prefetch={false} className="text-brand-dark hover:underline">Terms &amp; Conditions</Link>, cancellation policy, and travel insurance requirements for trekking in Nepal.
        </span>
      </label>
      <p className="mt-4 flex items-start gap-2.5 rounded-[10px] border border-[#2e7d32] bg-[#f9fff9] px-3 py-2.5 text-xs leading-[18px]">
        <ShieldCheck aria-hidden="true" strokeWidth={1.5} className="size-4.5 shrink-0 text-[#2e7d32]" />
        3D Secure &amp; SSL encrypted card processing via Himalayan Bank Limited (Visa, Mastercard, Amex, UnionPay).
      </p>
      {/* On small screens the full summary is further down the page. */}
      <p className="mt-4 flex items-center justify-between font-bold text-brand lg:hidden">
        Due Now <span className="font-serif text-2xl">{formatUsd(dueNow)}</span>
      </p>
      <button type="submit" disabled={isSending} className="mt-4 flex h-[52px] w-full items-center justify-center gap-2.5 rounded-full bg-brand text-sm text-white transition-colors hover:bg-brand-dark disabled:opacity-60">
        <Lock aria-hidden="true" strokeWidth={1.75} className="size-4" />
        {isSending ? "Saving Your Booking…" : "Proceed To Payment"}
      </button>
    </BookingStep>
  );
}
