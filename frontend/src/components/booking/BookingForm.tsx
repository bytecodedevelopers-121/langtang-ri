"use client";

import { useSearchParams } from "next/navigation";
import { Suspense, useState, type ReactNode, type SubmitEvent } from "react";
import { createBooking } from "@/features/bookings/api/create-booking";
import type { Country } from "@/features/bookings/data/countries";
import { priceOn, quote } from "@/features/bookings/lib/quote";
import type { BookingOptions, PaymentChoice } from "@/features/bookings/types/booking.types";
import type { PackageDeparture } from "@/features/packages/types/package-details.types";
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
  /** Used unless the page address has a ?date=. */
  defaultDate: string;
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
  const date = useSearchParams().get("date");
  const isDate = date !== null && /^\d{4}-\d{2}-\d{2}$/.test(date) && !Number.isNaN(Date.parse(date));
  return <BookingFields {...props} defaultDate={isDate ? date : props.defaultDate} />;
}

function BookingFields({ item, facts, defaultDate, departures, options, countries, children }: BookingFormProps) {
  const [date, setDate] = useState(defaultDate);
  const [travelers, setTravelers] = useState(2);
  const [addOnIds, setAddOnIds] = useState<string[]>([]);
  const [payment, setPayment] = useState<PaymentChoice>("deposit");
  const [promoCode, setPromoCode] = useState<string | null>(null);
  const [isSending, setIsSending] = useState(false);
  const [error, setError] = useState("");
  const [reference, setReference] = useState("");
  const promoPercent = options.promoCodes.find(({ code }) => code === promoCode)?.percent ?? 0;
  const price = priceOn(date, item.price, departures);
  const totals = quote({ price, travelers, addOnIds, promoPercent, payment, options });

  const toggleAddOn = (id: string) => setAddOnIds((ids) => (ids.includes(id) ? ids.filter((other) => other !== id) : [...ids, id]));

  const submit = async (event: SubmitEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (isSending) return;
    const form = new FormData(event.currentTarget);
    const text = (name: string) => String(form.get(name) ?? "").trim();
    const dialCode = countries.find(({ code }) => code === text("phoneCountry"))?.dialCode ?? "";

    setIsSending(true);
    setError("");
    const result = await createBooking({
      packageSlug: item.slug,
      startDate: date,
      travelers,
      addOnIds,
      promoCode,
      paymentChoice: payment === "full" ? "FULL" : "DEPOSIT",
      total: totals.total,
      fullName: text("fullName"),
      email: text("email"),
      country: text("country"),
      phone: `+${dialCode} ${text("phone")}`,
      whatsapp: text("whatsapp"),
      notes: text("notes"),
      acceptsTerms: form.has("terms"),
    });
    setIsSending(false);
    if ("error" in result) setError(result.error);
    else setReference(result.reference);
  };

  return (
    <div className="grid gap-8 lg:grid-cols-[minmax(0,771fr)_minmax(0,493fr)] lg:gap-[52px]">
      {reference ? <div className="min-w-0"><BookingSaved reference={reference} /></div> : <form onSubmit={submit} className="min-w-0 space-y-6 lg:space-y-9">
        <TripStep rate={totals.rate} date={date} onDate={setDate} travelers={travelers} maxTravelers={options.maxTravelers} onTravelers={setTravelers} />
        <AddOnsStep addOns={options.addOns} selected={addOnIds} onToggle={toggleAddOn} />
        <TravelerStep countries={countries} />
        <PaymentStep options={options} payment={payment} onPayment={setPayment} promoPercent={promoPercent} onPromo={setPromoCode} dueNow={totals.dueNow} isSending={isSending} />
        <p role="alert" className="text-center text-body">
          {error && <strong className="block rounded-xl border border-amber bg-[#fdf8f2] p-4">{error}</strong>}
        </p>
      </form>}
      <aside className="min-w-0">
        <div className="lg:sticky lg:top-[94px]">
          <BookingSummary item={item} price={price} facts={facts} date={date} travelers={travelers} payment={payment} options={options} totals={totals} />
          {children}
        </div>
      </aside>
    </div>
  );
}
