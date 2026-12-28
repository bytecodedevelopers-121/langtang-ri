import { useState } from "react";
import type { Country } from "@/features/bookings/data/countries";
import { BookingStep } from "./BookingStep";
import { Field, SelectInput, TextArea, TextInput } from "./fields";

export function TravelerStep({ countries }: { countries: Country[] }) {
  // Follows the nationality until the phone code is chosen by hand.
  const [country, setCountry] = useState("");
  const [dialCountry, setDialCountry] = useState<string>();

  return (
    <BookingStep number={3} title="Lead Traveler Details" description="Primary contact for permits, flight tickets, and trip confirmation">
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
          <div className="flex gap-2">
            <SelectInput aria-label="Phone country code" name="phoneCountry" required value={dialCountry ?? country} onChange={(event) => setDialCountry(event.target.value)} className="w-[112px] shrink-0">
              <option value="">Code</option>
              {countries.map(({ code, dialCode }) => <option key={code} value={code}>+{dialCode} ({code})</option>)}
            </SelectInput>
            <TextInput id="phone" name="phone" type="tel" required minLength={5} maxLength={20} pattern="[0-9 \(\)\-]+" title="Digits, spaces, brackets and dashes only" autoComplete="tel-national" placeholder="555 234 5678" className="min-w-0" />
          </div>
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
