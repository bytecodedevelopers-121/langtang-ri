import { Minus, Plus } from "lucide-react";
import { useSyncExternalStore } from "react";
import { formatUsd } from "@/lib/format";
import { BookingStep } from "./BookingStep";
import { Field, TextInput } from "@/components/forms/fields";

interface TripStepProps {
  rate: number;
  date: string;
  onDate: (date: string) => void;
  travelers: number;
  maxTravelers: number;
  onTravelers: (travelers: number) => void;
}

const tomorrow = () => new Date(Date.now() + 86_400_000).toISOString().slice(0, 10);
const never = () => () => {};
const stepButton = "grid size-9 place-items-center rounded-md bg-[#faf7f6] text-ink hover:bg-blush disabled:pointer-events-none disabled:opacity-40";

export function TripStep({ rate, date, onDate, travelers, maxTravelers, onTravelers }: TripStepProps) {
  // Only the browser knows today's date; the page itself is built ahead of time.
  const earliest = useSyncExternalStore(never, tomorrow, () => undefined);

  return (
    <BookingStep
      number={1}
      title="Trip Date & Number of Travelers"
      aside={<p className="rounded-full bg-[#fdf8f2] px-2.5 py-1 text-xs text-[#b45309]">{formatUsd(rate)} / Person</p>}
    >
      <div className="grid gap-x-6 gap-y-4 pt-2 sm:grid-cols-2">
        <Field label="Preferred Start Date" htmlFor="start-date" required>
          <TextInput id="start-date" name="startDate" type="date" required min={earliest} value={date} onChange={(event) => onDate(event.target.value)} />
        </Field>
        <div role="group" aria-labelledby="travelers-label">
          <p id="travelers-label" className="mb-2 text-sm font-bold text-ink">Number of Travelers<span aria-hidden="true"> *</span></p>
          <div className="flex h-[52px] items-center justify-between rounded-[10px] border border-line px-2">
            <button type="button" aria-label="One traveler fewer" disabled={travelers <= 1} onClick={() => onTravelers(travelers - 1)} className={stepButton}><Minus aria-hidden="true" className="size-4" /></button>
            <p role="status" className="text-sm"><strong className="mr-4 text-base text-ink">{travelers}</strong>{travelers === 1 ? "Trekker" : "Trekkers"}</p>
            <button type="button" aria-label="One traveler more" disabled={travelers >= maxTravelers} onClick={() => onTravelers(travelers + 1)} className={stepButton}><Plus aria-hidden="true" className="size-4" /></button>
          </div>
        </div>
      </div>
    </BookingStep>
  );
}
