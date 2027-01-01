import { useState } from "react";
import { TextInput } from "@/components/forms/fields";
import { checkPromoCode } from "@/features/bookings/api/check-promo-code";
import type { PromoCode } from "@/features/bookings/types/booking.types";
import { formatUsd } from "@/lib/format";

interface PromoCodeFieldProps {
  packageSlug: string;
  promo: PromoCode | null;
  /** What it takes off this booking. */
  promoDiscount: number;
  onPromo: (promo: PromoCode | null) => void;
  /** Why the code was refused, by the check here or by the booking itself. */
  problem: string;
  onProblem: (problem: string) => void;
  isChecking: boolean;
  onChecking: (isChecking: boolean) => void;
  isSending: boolean;
}

export function PromoCodeField({ packageSlug, promo, promoDiscount, onPromo, problem, onProblem, isChecking, onChecking, isSending }: PromoCodeFieldProps) {
  const [code, setCode] = useState("");

  const apply = async () => {
    if (isChecking || isSending) return;
    onPromo(null);
    onProblem("");
    if (!code.trim()) return;
    onChecking(true);
    const result = await checkPromoCode(code.trim(), packageSlug);
    onChecking(false);
    if ("error" in result) onProblem(result.error);
    else onPromo(result.data);
  };

  const isWholePercentage = promo?.type === "PERCENT" && (promo.maxDiscount === null || promoDiscount < promo.maxDiscount);

  return (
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
          // The answer belongs to the code that was asked about.
          readOnly={isChecking || isSending}
          onChange={(event) => {
            setCode(event.target.value);
            onPromo(null);
            onProblem("");
          }}
          onKeyDown={(event) => {
            // Enter applies the code instead of sending the whole form.
            if (event.key !== "Enter") return;
            event.preventDefault();
            void apply();
          }}
          className="min-w-0 flex-1 basis-40 uppercase placeholder:normal-case"
        />
        <button type="button" onClick={apply} disabled={isChecking || isSending} className="disabled:opacity-60 h-[50px] rounded-full border border-amber bg-[#fff0de] px-6 text-sm font-bold text-[#b45309] hover:bg-amber hover:text-white">{isChecking ? "Checking…" : "Apply Code"}</button>
      </div>
      <p id="promo-result" role="status" className="text-sm">
        {promo && promoDiscount > 0 && <span className="mt-2 block text-[#2e7d32]">{isWholePercentage ? `${promo.value}%` : formatUsd(promoDiscount)} discount applied.</span>}
        {promo && promoDiscount === 0 && <span className="mt-2 block text-brand">This code is for bookings of at least {formatUsd(promo.minSubtotal)}, so it takes nothing off yet.</span>}
        {problem && <span className="mt-2 block text-brand">{problem}</span>}
        {code.trim() && !promo && !problem && !isChecking && <span className="mt-2 block">Press Apply Code to use it.</span>}
      </p>
    </div>
  );
}
