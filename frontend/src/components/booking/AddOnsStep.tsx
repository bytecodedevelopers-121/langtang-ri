import type { AddOn } from "@/features/bookings/types/booking.types";
import { formatUsd } from "@/lib/format";
import { BookingStep } from "./BookingStep";

export function AddOnsStep({ addOns, selected, onToggle }: { addOns: AddOn[]; selected: string[]; onToggle: (id: string) => void }) {
  return (
    <BookingStep number={2} title="Add-Ons & Extra Options" description="Optional upgrades you can customize for your trek">
      <ul className="space-y-2">
        {addOns.map(({ id, name, description, price, perPerson }) => (
          <li key={id}>
            <label className="flex cursor-pointer flex-wrap items-start gap-x-2 gap-y-1 rounded-[10px] border border-line bg-surface p-4 hover:border-muted has-checked:border-brand has-checked:bg-blush">
              <input type="checkbox" name="addOns" value={id} checked={selected.includes(id)} onChange={() => onToggle(id)} className="mt-0.5 size-4 shrink-0 accent-brand" />
              <span className="min-w-0 grow basis-52">
                <span className="block text-sm text-ink">{name}</span>
                <span className="mt-1.5 block text-xs text-muted">{description}</span>
              </span>
              <span className="ml-6 whitespace-nowrap sm:ml-0">
                <strong className="text-lg text-brand">+ {formatUsd(price)}</strong>
                {perPerson && <span className="ml-1 text-xs">/ pax</span>}
              </span>
            </label>
          </li>
        ))}
      </ul>
    </BookingStep>
  );
}
