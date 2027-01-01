"use client";

import { useState, useSyncExternalStore } from "react";
import { CheckedForm } from "@/components/forms/CheckedForm";
import { Field, lightLabels, SelectInput, TextArea, TextInput, tintedFields } from "@/components/forms/fields";
import { FormSaved } from "@/components/forms/FormSaved";
import { PersonFields } from "@/components/forms/PersonFields";
import { readPhone } from "@/components/forms/PhoneInput";
import { SubmitButton } from "@/components/forms/SubmitButton";
import { useMessageForm } from "@/components/forms/useMessageForm";
import { routes } from "@/config/routes";
import type { Country } from "@/features/bookings/data/countries";
import { toLines } from "@/features/contact/api/send-message";
import { formatDate } from "@/lib/format";

const HOTELS = ["Budget (guesthouse or teahouse)", "Standard (3-star)", "Comfort (4-star)", "Luxury (5-star)", "Not sure yet"];
const BUDGETS = ["Under US$1,000", "US$1,000 – 2,000", "US$2,000 – 3,500", "US$3,500 – 5,000", "Over US$5,000", "Not sure yet"];

const tomorrow = () => new Date(Date.now() + 86_400_000).toISOString().slice(0, 10);
const never = () => () => {};
const sectionTitle = "font-display text-[32px] leading-[1.2] text-ink";
const grid = "mt-8 grid gap-x-[22px] gap-y-5 sm:grid-cols-2";

const Options = ({ values }: { values: string[] }) => values.map((value) => <option key={value}>{value}</option>);

export function CustomTripForm({ tripTypes, countries }: { tripTypes: string[]; countries: Country[] }) {
  // Only the browser knows today's date; the page itself is built ahead of time.
  const earliest = useSyncExternalStore(never, tomorrow, () => undefined);
  const [country, setCountry] = useState("");

  const { submit, error, isSending, isSent } = useMessageForm((form, text) => ({
    name: `${text("firstName")} ${text("lastName")}`,
    email: text("email"),
    phone: readPhone(form, countries),
    type: "Custom trip",
    url: routes.customTrip,
    numberOfTraveller: Number(text("adults")) + Number(text("children")),
    message: [
      toLines([
        ["Trip type", text("tripType")],
        ["Approx. date", formatDate(text("date"))],
        ["Duration", text("days") && `${text("days")} days`],
        ["Adults", text("adults")],
        ["Children under 10", text("children")],
        ["Hotel", text("hotel")],
        ["Budget per person", text("budget")],
        ["Country", countries.find(({ code }) => code === text("country"))?.name ?? ""],
      ]),
      text("details"),
    ].join("\n\n"),
  }));

  if (isSent) {
    return (
      <FormSaved title="Your trip request is sent" link={{ label: "See Our Packages", href: routes.packages }}>
        <p className="mx-auto mt-4 max-w-md leading-[26px]">Thank you. We’ll read through it and reply by email. Nothing is booked yet.</p>
      </FormSaved>
    );
  }

  return (
    <CheckedForm onSubmit={submit} className={`${tintedFields} ${lightLabels}`}>
      <h2 className={sectionTitle}>Trip Detail</h2>
      <div className={grid}>
        <Field label="Trip Type" htmlFor="trip-type" required>
          <SelectInput id="trip-type" name="tripType" required defaultValue="">
            <option value="">Select one option</option>
            <Options values={tripTypes} />
          </SelectInput>
        </Field>
        <Field label="Approx. Date of Travel" htmlFor="date" required>
          <TextInput id="date" name="date" type="date" required min={earliest} />
        </Field>
        <Field label="Trip Duration (days)" htmlFor="days">
          <TextInput id="days" name="days" type="number" min={1} max={120} />
        </Field>
        <div className="grid grid-cols-2 items-end gap-5">
          <Field label="Number of Adults" htmlFor="adults" required>
            <TextInput id="adults" name="adults" type="number" required min={1} max={100} />
          </Field>
          <Field label="Children under 10" htmlFor="children">
            <TextInput id="children" name="children" type="number" min={0} max={50} />
          </Field>
        </div>
        <Field label="Hotel Type" htmlFor="hotel">
          <SelectInput id="hotel" name="hotel" defaultValue="">
            <option value="">Select one option</option>
            <Options values={HOTELS} />
          </SelectInput>
        </Field>
        <Field label="Estimated Budget (per person)" htmlFor="budget">
          <SelectInput id="budget" name="budget" defaultValue="">
            <option value="">Select a range</option>
            <Options values={BUDGETS} />
          </SelectInput>
        </Field>
        <Field label="More Information" htmlFor="details" required className="sm:col-span-2">
          <TextArea id="details" name="details" required rows={5} maxLength={2000} placeholder="Places you want to see, your trekking experience, anything we should plan around…" />
        </Field>
      </div>

      <h2 className={`${sectionTitle} mt-6 border-t-[3px] border-line pt-9`}>Personal Information</h2>
      <div className={grid}>
        <PersonFields countries={countries} country={country} />
        <Field label="Country" htmlFor="country" className="sm:col-span-2">
          <SelectInput id="country" name="country" autoComplete="country" value={country} onChange={(event) => setCountry(event.target.value)}>
            <option value="">Select your country</option>
            {countries.map(({ code, name }) => <option key={code} value={code}>{name}</option>)}
          </SelectInput>
        </Field>
      </div>
      <div className="mt-10"><SubmitButton isSending={isSending} error={error}>Submit Tailored Trip</SubmitButton></div>
    </CheckedForm>
  );
}
