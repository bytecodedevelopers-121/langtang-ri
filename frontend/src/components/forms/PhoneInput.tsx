"use client";

import { useState } from "react";
import type { Country } from "@/features/bookings/data/countries";
import { FieldProblem } from "./FieldProblem";
import { SelectInput, TextInput } from "./fields";
import { useFormState } from "./form-state";

/** Country code and number. Read them with `readPhone`. */
export function PhoneInput({ id, countries, country = "" }: { id: string; countries: Country[]; /** Its code shows until another is chosen by hand. */ country?: string }) {
  const [chosen, setChosen] = useState<string>();
  const { problems } = useFormState();
  return (
    <>
      <div className="flex gap-2">
        <SelectInput aria-label="Phone country code" name="phoneCountry" required value={chosen ?? country} onChange={(event) => setChosen(event.target.value)} className="w-[112px] shrink-0">
          <option value="">Code</option>
          {countries.map(({ code, dialCode }) => <option key={code} value={code}>+{dialCode} ({code})</option>)}
        </SelectInput>
        <TextInput id={id} name="phone" type="tel" required maxLength={20} pattern="[0-9 \(\)\-]+" autoComplete="tel-national" placeholder="555 234 5678" className="min-w-0" />
      </div>
      {/* The number's own message, below this, says the same. */}
      {!problems[id] && <FieldProblem name="phoneCountry" />}
    </>
  );
}

/** "+977 984 1234567" */
export function readPhone(form: FormData, countries: Country[]): string {
  const dialCode = countries.find(({ code }) => code === form.get("phoneCountry"))?.dialCode ?? "";
  return `+${dialCode} ${String(form.get("phone") ?? "").trim()}`;
}
