"use client";

import { useSearchParams } from "next/navigation";
import { Suspense, useState, type ReactNode, type SubmitEvent } from "react";
import { readPhone } from "@/components/forms/PhoneInput";
import { createBooking } from "@/features/bookings/api/create-booking";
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
  /** Used unless the page address has a ?date=. */
  defaultDate: string;
  /** Used unless the page address has a ?travelers=. */
  defaultTravelers?: number;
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
  return <BookingFields {...props} defaultDate={isDate ? date : props.defaultDate} defaultTravelers={Number.isInteger(travelers) && travelers > 0 ? travelers : undefined} />;
}

function BookingFields({ item, facts, defaultDate, defaultTravelers = 2, departures, groupPrices: allGroupPrices, options, countries, children }: BookingFormProps) {
  const [date, setDate] = useState(defaultDate);
  const [travelers, setTravelers] = useState(Math.min(defaultTravelers, options.maxTravelers));
  const [addOnIds, setAddOnIds] = useState<string[]>([]);
  const [payment, setPayment] = useState<PaymentChoice>(options.deposits[0] ?? null);
  const [promo, setPromo] = useState<PromoCode | null>(null);
  const [isSending, setIsSending] = useState(false);
  const [error, setError] = useState("");
  const [reference, setReference] = useState("");
  const hasAddOns = options.addOns.length > 0;
  const price = priceOn(date, item.price, departures);
  const groupPrices = groupPricesOn(date, allGroupPrices, departures);
  const totals = quote({ price, groupPrices, travelers, addOnIds, promoPercent: promo?.percent ?? 0, payment, options });

  const toggleAddOn = (id: string) => setAddOnIds((ids) => (ids.includes(id) ? ids.filter((other) => other !== id) : [...ids, id]));

  const submit = async (event: SubmitEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (isSending) return;
    const form = new FormData(event.currentTarget);
    const text = (name: string) => String(form.get(name) ?? "").trim();

    setIsSending(true);
    setError("");
    const result = await createBooking({
      packageSlug: item.slug,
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
    });
    setIsSending(false);
    if ("error" in result) setError(result.error);
    else setReference(result.reference);
  };

  return (
    <div className="grid gap-8 lg:grid-cols-[minmax(0,771fr)_minmax(0,493fr)] lg:gap-[52px]">
      {reference ? <div className="min-w-0"><BookingSaved reference={reference} /></div> : <form onSubmit={submit} className="min-w-0 space-y-6 lg:space-y-9">
        <TripStep rate={totals.rate} date={date} onDate={setDate} travelers={travelers} maxTravelers={options.maxTravelers} onTravelers={setTravelers} />
        {hasAddOns && <AddOnsStep addOns={options.addOns} selected={addOnIds} onToggle={toggleAddOn} />}
        <TravelerStep number={hasAddOns ? 3 : 2} countries={countries} />
        <PaymentStep number={hasAddOns ? 4 : 3} options={options} payment={payment} onPayment={setPayment} promo={promo} onPromo={setPromo} dueNow={totals.dueNow} isSending={isSending} />
        <p role="alert" className="text-center text-body">
          {error && <strong className="block rounded-xl border border-amber bg-[#fdf8f2] p-4">{error}</strong>}
        </p>
      </form>}
      <aside className="min-w-0">
        <div className="lg:sticky lg:top-[94px]">
          <BookingSummary item={item} price={price} groupPrices={groupPrices} facts={facts} date={date} travelers={travelers} payment={payment} options={options} totals={totals} />
          {children}
        </div>
      </aside>
    </div>
  );
}
