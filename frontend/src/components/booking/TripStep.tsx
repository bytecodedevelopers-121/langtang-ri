import { Lock, Users } from "lucide-react";
import { FieldProblem } from "@/components/forms/FieldProblem";
import { Field, TextInput } from "@/components/forms/fields";
import { useTomorrow } from "@/features/bookings/lib/use-tomorrow";
import type { PackageDeparture } from "@/features/packages/types/package-details.types";
import { formatDateRange, formatUsd } from "@/lib/format";
import { cn } from "@/lib/utils";
import { BookingStep } from "./BookingStep";
import { SeatsLeft } from "./SeatsLeft";
import { TravelerStepper } from "./TravelerStepper";

interface TripStepProps {
  rate: number;
  departures: PackageDeparture[];
  isPrivate: boolean;
  onPrivate: (isPrivate: boolean) => void;
  /** Of the group departure. */
  departure: PackageDeparture | undefined;
  onDeparture: (startDate: string) => void;
  /** Of the private trip. */
  date: string;
  onDate: (date: string) => void;
  travelers: number;
  maxTravelers: number;
  onTravelers: (travelers: number) => void;
}

const card = "flex cursor-pointer gap-3 rounded-2xl border-2 border-line p-4 transition-colors has-checked:border-brand has-checked:bg-blush has-disabled:cursor-not-allowed has-disabled:opacity-60";

export function TripStep({ rate, departures, isPrivate, onPrivate, departure, onDeparture, date, onDate, travelers, maxTravelers, onTravelers }: TripStepProps) {
  const earliest = useTomorrow();
  const hasOpenDepartures = departures.some(({ spotsLeft }) => spotsLeft > 0);
  const sameDay = departures.find(({ startDate, spotsLeft }) => startDate === date && spotsLeft > 0);

  const kinds = [
    { value: false, title: "Group departure", text: hasOpenDepartures ? "Join others on one of our fixed dates." : "No departures with free seats at the moment.", Icon: Users },
    { value: true, title: "Private trip", text: "Just your party, on the date you choose.", Icon: Lock },
  ];

  return (
    <BookingStep
      number={1}
      title="Trip Date & Number of Travelers"
      aside={<p className="rounded-full bg-[#fdf8f2] px-2.5 py-1 text-xs text-[#b45309]">{formatUsd(rate)} / Person</p>}
    >
      <fieldset className="grid gap-3 pt-2 sm:grid-cols-2">
        <legend className="mb-2 text-sm font-bold text-ink">How would you like to travel?</legend>
        {kinds.map(({ value, title, text, Icon }) => (
          <label key={title} className={card}>
            <input type="radio" name="trip" checked={isPrivate === value} disabled={!value && !hasOpenDepartures} onChange={() => onPrivate(value)} className="mt-1 size-4 shrink-0 accent-brand" />
            <span className="min-w-0 grow">
              <strong className="block text-ink">{title}</strong>
              <span className="text-sm text-muted">{text}</span>
            </span>
            <Icon aria-hidden="true" strokeWidth={1.5} className="size-5 shrink-0 text-brand" />
          </label>
        ))}
      </fieldset>

      {!isPrivate && (
        <fieldset className="mt-5">
          <legend className="mb-2 text-sm font-bold text-ink">Choose a Departure<span aria-hidden="true"> *</span></legend>
          {!departure && <p role="status" className="mb-3 text-sm text-brand">The departure you picked is full or no longer available. Please choose another one.</p>}
          <ul className="max-h-[336px] divide-y divide-line overflow-y-auto rounded-xl border border-line">
            {departures.map(({ startDate, endDate, price, hasOwnPrice, spotsLeft }) => (
              <li key={startDate}>
                <label className="flex cursor-pointer flex-wrap items-center gap-x-3 gap-y-1 px-4 py-3 transition-colors has-checked:bg-blush has-disabled:cursor-not-allowed has-disabled:opacity-60">
                  <input type="radio" name="departure" required value={startDate} checked={departure?.startDate === startDate} disabled={spotsLeft === 0} onChange={() => onDeparture(startDate)} className="size-4 shrink-0 accent-brand" />
                  <span className="grow text-sm font-bold text-ink">{formatDateRange(startDate, endDate)}</span>
                  {hasOwnPrice && <span className="text-sm">{formatUsd(price)}</span>}
                  <SeatsLeft count={spotsLeft} />
                </label>
              </li>
            ))}
          </ul>
          <FieldProblem name="departure" />
        </fieldset>
      )}

      <div className={cn("mt-5 grid gap-x-6 gap-y-4", isPrivate && "sm:grid-cols-2")}>
        {isPrivate && (
          <Field label="Preferred Start Date" htmlFor="start-date" required>
            <TextInput id="start-date" name="startDate" type="date" required min={earliest} value={date} onChange={(event) => onDate(event.target.value)} />
          </Field>
        )}
        <div>
          <p id="travelers-label" className="mb-2 text-sm font-bold text-ink">Number of Travelers<span aria-hidden="true"> *</span></p>
          <TravelerStepper labelledBy="travelers-label" value={travelers} max={maxTravelers} onChange={onTravelers}>
            <strong className="mr-4 text-base text-ink">{travelers}</strong>{travelers === 1 ? "Trekker" : "Trekkers"}
          </TravelerStepper>
        </div>
      </div>
      {!isPrivate && departure && travelers === departure.spotsLeft && <p role="status" className="mt-3 text-sm text-[#9a4a06]">You are taking every seat left on this departure.</p>}
      {isPrivate && sameDay && (
        <p className="mt-3 text-sm">
          One of our groups leaves on this day too.{" "}
          <button type="button" onClick={() => { onDeparture(sameDay.startDate); onPrivate(false); }} className="font-bold text-brand hover:underline">Join it instead</button>
        </p>
      )}
    </BookingStep>
  );
}
