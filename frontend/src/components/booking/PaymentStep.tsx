import { ShieldCheck } from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";
import { routes } from "@/config/routes";
import type { BookingOptions, PaymentChoice } from "@/features/bookings/types/booking.types";
import { formatUsd } from "@/lib/format";
import { BookingStep } from "./BookingStep";
import { Captcha } from "@/components/forms/Captcha";
import { FieldProblem } from "@/components/forms/FieldProblem";
import { useProblemProps } from "@/components/forms/form-state";

interface PaymentStepProps {
  number: number;
  options: BookingOptions;
  payment: PaymentChoice;
  onPayment: (payment: PaymentChoice) => void;
  dueNow: number;
  isSending: boolean;
  /** A code is being checked, so the price may still change. */
  isChecking: boolean;
  /** Between the ways to pay and the terms. */
  children: ReactNode;
}

export function PaymentStep({ number, options, payment, onPayment, dueNow, isSending, isChecking, children }: PaymentStepProps) {
  const { deposits } = options;
  const termsProblem = useProblemProps("terms");

  const choices = [
    ...deposits.map((percent) => ({
      value: percent,
      title: `${percent}% Deposit Payment`,
      text: `Pay ${percent}% to confirm; pay the remaining ${100 - percent}% in Kathmandu upon arrival.`,
      note: "Non-Refundable",
    })),
    { value: null, title: "Full Payment (100%)", text: "Pay for the whole trip to confirm, with nothing left to pay in Kathmandu.", note: undefined },
  ];

  return (
    <BookingStep number={number} title="Payment Option & Confirmation" description={deposits.length > 0 ? "Reserve your spot with a deposit or pay in full" : undefined}>
      <fieldset className="grid gap-4 pt-2 sm:grid-cols-2">
        <legend className="sr-only">How much to pay to confirm</legend>
        {/* The legend counts as the first child, so a last card without a neighbour is an even one. */}
        {choices.map(({ value, title, text, note }) => (
          <label key={title} className="flex cursor-pointer gap-2 rounded-2xl border-2 border-line bg-blush p-4 text-sm leading-6 has-checked:border-brand has-checked:bg-white sm:last:even:col-span-2">
            <input type="radio" name="payment" value={value ?? "full"} checked={payment === value} onChange={() => onPayment(value)} className="mt-1 size-4 shrink-0 accent-brand" />
            <span>
              <strong className="block text-ink">{title}</strong>
              <span className="text-muted">{text}</span> {note && <span className="text-xs text-muted">{note}</span>}
            </span>
          </label>
        ))}
      </fieldset>

      {children}

      <label className="mt-3 flex cursor-pointer items-start gap-2 text-xs leading-[18px]">
        <input type="checkbox" name="terms" required {...termsProblem} className="mt-0.5 size-4 shrink-0 accent-brand" />
        <span>
          I accept the <Link href={routes.terms} target="_blank" prefetch={false} className="text-brand-dark hover:underline">Terms &amp; Conditions</Link>, cancellation policy, and <Link href={routes.travelInsurance} target="_blank" prefetch={false} className="text-brand-dark hover:underline">travel insurance requirements</Link> for trekking in Nepal.
        </span>
      </label>
      <FieldProblem name="terms" />
      <p className="mt-4 flex items-start gap-2.5 rounded-[10px] border border-[#2e7d32] bg-[#f9fff9] px-3 py-2.5 text-xs leading-[18px]">
        <ShieldCheck aria-hidden="true" strokeWidth={1.5} className="size-4.5 shrink-0 text-[#2e7d32]" />
        Nothing is charged now. We’ll contact you to confirm your trip and arrange the payment.
      </p>
      {/* On small screens the full summary is further down the page. */}
      <p className="mt-4 flex items-center justify-between font-bold text-brand lg:hidden">
        Due to Confirm <span className="font-serif text-2xl">{formatUsd(dueNow)}</span>
      </p>
      <div className="mt-4 empty:hidden"><Captcha /></div>
      <button type="submit" disabled={isSending || isChecking} className="mt-4 flex h-[52px] w-full items-center justify-center gap-2.5 rounded-full bg-brand text-sm text-white transition-colors hover:bg-brand-dark disabled:opacity-60">
        {isSending ? "Saving Your Booking…" : "Place My Booking"}
      </button>
    </BookingStep>
  );
}
