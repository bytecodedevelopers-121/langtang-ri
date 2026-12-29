"use client";

import { CheckedForm } from "@/components/forms/CheckedForm";
import { Field, lightLabels, TextArea, TextInput, tintedFields } from "@/components/forms/fields";
import { FormSaved } from "@/components/forms/FormSaved";
import { PersonFields } from "@/components/forms/PersonFields";
import { readPhone } from "@/components/forms/PhoneInput";
import { SubmitButton } from "@/components/forms/SubmitButton";
import { useMessageForm } from "@/components/forms/useMessageForm";
import { routes } from "@/config/routes";
import type { Country } from "@/features/bookings/data/countries";
import { toLines } from "@/features/contact/api/send-message";

export function ContactForm({ countries }: { countries: Country[] }) {
  const { submit, error, isSending, isSent } = useMessageForm((form, text) => ({
    name: `${text("firstName")} ${text("lastName")}`,
    email: text("email"),
    phone: readPhone(form, countries),
    type: "Contact form",
    url: routes.contact,
    message: [toLines([["Subject", text("subject")]]), text("message")].filter(Boolean).join("\n\n"),
  }));

  if (isSent) {
    return (
      <FormSaved title="Your message is sent" link={{ label: "See Our Packages", href: routes.packages }} className="self-center">
        <p className="mt-4 leading-[26px]">Thank you for writing to us. We’ll reply by email.</p>
      </FormSaved>
    );
  }

  return (
    <CheckedForm onSubmit={submit} className={`${tintedFields} ${lightLabels}`}>
      <div className="grid gap-x-4 gap-y-5 sm:grid-cols-2">
        <PersonFields countries={countries} />
        <Field label="Subject" htmlFor="subject" className="sm:col-span-2">
          <TextInput id="subject" name="subject" maxLength={150} />
        </Field>
        <Field label="Message" htmlFor="message" required className="sm:col-span-2">
          <TextArea id="message" name="message" required rows={5} maxLength={2500} />
        </Field>
      </div>
      <div className="mt-8"><SubmitButton isSending={isSending} error={error}>Submit Message</SubmitButton></div>
    </CheckedForm>
  );
}
