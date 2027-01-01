import type { Country } from "@/features/bookings/data/countries";
import { Field, TextInput } from "./fields";
import { PhoneInput } from "./PhoneInput";

/** Who is writing: firstName, lastName, email and phone. */
export function PersonFields({ countries, country }: { countries: Country[]; country?: string }) {
  return (
    <>
      <Field label="First Name" htmlFor="first-name" required>
        <TextInput id="first-name" name="firstName" required maxLength={100} autoComplete="given-name" />
      </Field>
      <Field label="Last Name" htmlFor="last-name" required>
        <TextInput id="last-name" name="lastName" required maxLength={100} autoComplete="family-name" />
      </Field>
      <Field label="Email Address" htmlFor="email" required>
        <TextInput id="email" name="email" type="email" required maxLength={255} autoComplete="email" placeholder="name@example.com" />
      </Field>
      <Field label="Phone Number" htmlFor="phone" required>
        <PhoneInput id="phone" countries={countries} country={country} />
      </Field>
    </>
  );
}
