import { useState } from "react";
import type { Country } from "@/features/bookings/data/countries";
import { BookingStep } from "./BookingStep";
import { PhoneInput } from "@/components/forms/PhoneInput";
import { Field, SelectInput, TextArea, TextInput } from "@/components/forms/fields";

export function TravelerStep({ number, countries }: { number: number; countries: Country[] }) {
  const [country, setCountry] = useState("");

  return (
    <BookingStep number={number} title="Lead Traveler Details" description="Primary contact for permits, flight tickets, and trip confirmation">
      <div className="grid gap-4 pt-1 sm:grid-cols-2">
        <Field label="Full Name (as per Passport)" htmlFor="full-name" required>
          <TextInput id="full-name" name="fullName" required maxLength={150} autoComplete="name" placeholder="e.g. Sarah Jenkins" />
        </Field>
        <Field label="Email Address" htmlFor="email" required>
          <TextInput id="email" name="email" type="email" required maxLength={255} autoComplete="email" placeholder="sarah@example.com" />
        </Field>
        <Field label="Country / Nationality" htmlFor="country" required>
          <SelectInput id="country" name="country" required autoComplete="country" value={country} onChange={(event) => setCountry(event.target.value)}>
            <option value="">Choose your country</option>
            {countries.map(({ code, name }) => <option key={code} value={code}>{name}</option>)}
          </SelectInput>
        </Field>
        <Field label="Phone Number" htmlFor="phone" required>
          <PhoneInput id="phone" countries={countries} country={country} />
        </Field>
        <Field label="WhatsApp Number (for quick arrival coordination)" htmlFor="whatsapp" className="sm:col-span-2">
          <TextInput id="whatsapp" name="whatsapp" type="tel" maxLength={25} placeholder="+1 555 234 5678" />
        </Field>
        <Field label="Extra Requirements / Dietary Notes (Optional)" htmlFor="notes" className="sm:col-span-2">
          <TextArea id="notes" name="notes" rows={3} maxLength={2000} placeholder="Airport pickup flight details, vegetarian meals, single room supplement, or celebrating a milestone..." />
        </Field>
      </div>
    </BookingStep>
  );
}
