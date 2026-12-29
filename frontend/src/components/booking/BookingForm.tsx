"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useRef, useState, type ReactNode } from "react";
import { captchaToken } from "@/components/forms/Captcha";
import { CheckedForm } from "@/components/forms/CheckedForm";
import { readPhone } from "@/components/forms/PhoneInput";
import { createBooking, newSubmissionId } from "@/features/bookings/api/create-booking";
import type { Country } from "@/features/bookings/data/countries";
import { groupPricesOn, priceOn, quote } from "@/features/bookings/lib/quote";
import type { BookingOptions, PaymentChoice, PromoCode } from "@/features/bookings/types/booking.types";
import type { GroupPrice, PackageDeparture } from "@/features/packages/types/package-details.types";
import type { TravelPackage } from "@/features/packages/types/package.types";
import { AddOnsStep } from "./AddOnsStep";
import { BookingSaved } from "./BookingSaved";
import { BookingSummary } from "./BookingSummary";
import { PaymentStep } from "./PaymentStep";
import { TravelerStep } from "./TravelerStep";
import { TripStep } from "./TripStep";

interface BookingFormProps {
  item: TravelPackage;
  facts: string;
  /** What was already chosen, from the page's address. See `routes.book`. */
  chosen?: { departure: string | null; isPrivate: boolean; date: string; travelers?: number };
  groupPrices: GroupPrice[];
  departures: PackageDeparture[];
  options: BookingOptions;
  countries: Country[];
  /** Shown under the price summary. */
  children: ReactNode;
}

export function BookingForm(props: BookingFormProps) {
  // Locked until the browser has read the address: anything typed before then would be lost.
  return (
    <Suspense fallback={<fieldset disabled className="contents"><BookingFields {...props} /></fieldset>}>
      <BookingFromAddress {...props} />
    </Suspense>
  );
}

function BookingFromAddress(props: BookingFormProps) {
  const address = useSearchParams();
  const date = address.get("date");
  const travelers = Number(address.get("travelers"));
  const isDate = date !== null && /^\d{4}-\d{2}-\d{2}$/.test(date) && !Number.isNaN(Date.parse(date));
  const chosen = {
    departure: address.get("departure"),
    isPrivate: address.get("trip") === "private",
    date: isDate ? date : "",
    travelers: Number.isInteger(travelers) && travelers > 0 ? travelers : undefined,
  };
  return <BookingFields {...props} chosen={chosen} />;
}

function BookingFields({ item, facts, chosen, departures, groupPrices: allGroupPrices, options, countries, children }: BookingFormProps) {
  const router = useRouter();
  const open = departures.filter(({ spotsLeft }) => spotsLeft > 0);
  const [wantsPrivate, setWantsPrivate] = useState(chosen?.isPrivate ?? false);
  const [departureDate, setDepartureDate] = useState(chosen?.departure ?? open[0]?.startDate ?? "");
  const [privateDate, setPrivateDate] = useState(chosen?.date ?? "");
  const [wanted, setTravelers] = useState(chosen?.travelers ?? 2);
  const [addOnIds, setAddOnIds] = useState<string[]>([]);
  const [payment, setPayment] = useState<PaymentChoice>(options.deposits[0] ?? null);
  const [promo, setPromo] = useState<PromoCode | null>(null);
  const [isSending, setIsSending] = useState(false);
  const [error, setError] = useState("");
  const [reference, setReference] = useState("");
  /** Sent again unchanged, it is the same booking: the first may have been saved although its answer got lost. */
  const submission = useRef({ content: "", id: "" });
  const hasAddOns = options.addOns.length > 0;

  const isPrivate = wantsPrivate || open.length === 0;
  const departure = isPrivate ? undefined : open.find(({ startDate }) => startDate === departureDate);
  const date = isPrivate ? privateDate : (departure?.startDate ?? "");
  // A group departure can't take more people than it has seats.
  const maxTravelers = Math.min(options.maxTravelers, departure?.spotsLeft ?? options.maxTravelers);
  const travelers = Math.min(wanted, maxTravelers);
  // A private trip never costs a departure's own price, even on the same day.
  const pricedDates = departure ? [departure] : [];
  const price = priceOn(date, item.price, pricedDates);
  const groupPrices = groupPricesOn(date, allGroupPrices, pricedDates);
  const totals = quote({ price, groupPrices, travelers, addOnIds, promoPercent: promo?.percent ?? 0, payment, options });

  const toggleAddOn = (id: string) => setAddOnIds((ids) => (ids.includes(id) ? ids.filter((other) => other !== id) : [...ids, id]));

  const submit = async (form: FormData) => {
    if (isSending) return false;
    const text = (name: string) => String(form.get(name) ?? "").trim();

    setIsSending(true);
    setError("");
    const booking = {
      packageSlug: item.slug,
      isGroupDate: !isPrivate,
      startDate: date,
      travelers,
      addOnIds,
      promoCode: promo?.code ?? null,
      depositPercent: payment,
      total: totals.total,
      fullName: text("fullName"),
      email: text("email"),
      country: text("country"),
      phone: readPhone(form, countries),
      whatsapp: text("whatsapp"),
      notes: text("notes"),
      acceptsTerms: form.has("terms"),
    };
    const content = JSON.stringify(booking);
    if (submission.current.content !== content) submission.current = { content, id: newSubmissionId() };
    const result = await createBooking({ ...booking, submissionId: submission.current.id, captchaToken: captchaToken(form) });
    setIsSending(false);
    if ("error" in result) {
      setError(result.error);
      // The seats or the price have changed: show the latest. What was typed stays. After any other error the booking may have been
      // saved, and showing its own seats as gone would stop the traveler from trying again.
      if (result.status === 404 || result.status === 409) router.refresh();
    } else setReference(result.reference);
  };

  return (
    <div className="grid gap-8 lg:grid-cols-[minmax(0,771fr)_minmax(0,493fr)] lg:gap-[52px]">
      {reference ? <div className="min-w-0"><BookingSaved reference={reference} seats={departure ? travelers : 0} /></div> : <CheckedForm onSubmit={submit} className="min-w-0 space-y-6 lg:space-y-9">
        <TripStep
          rate={totals.rate}
          departures={departures}
          isPrivate={isPrivate}
          onPrivate={setWantsPrivate}
          departure={departure}
          onDeparture={setDepartureDate}
          date={privateDate}
          onDate={setPrivateDate}
          travelers={travelers}
          maxTravelers={maxTravelers}
          onTravelers={setTravelers}
        />
        {hasAddOns && <AddOnsStep addOns={options.addOns} selected={addOnIds} onToggle={toggleAddOn} />}
        <TravelerStep number={hasAddOns ? 3 : 2} countries={countries} />
        <PaymentStep number={hasAddOns ? 4 : 3} options={options} payment={payment} onPayment={setPayment} promo={promo} onPromo={setPromo} dueNow={totals.dueNow} isSending={isSending} />
        <p role="alert" className="text-center text-body">
          {error && <strong className="block rounded-xl border border-amber bg-[#fdf8f2] p-4">{error}</strong>}
        </p>
      </CheckedForm>}
      <aside className="min-w-0">
        <div className="lg:sticky lg:top-[94px]">
          <BookingSummary item={item} price={price} groupPrices={groupPrices} facts={facts} isPrivate={isPrivate} date={date} travelers={travelers} payment={payment} options={options} totals={totals} />
          {children}
        </div>
      </aside>
    </div>
  );
}
