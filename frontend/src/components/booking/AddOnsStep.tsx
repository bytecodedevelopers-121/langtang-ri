import { extraQuantity, priceUnit } from "@/features/bookings/lib/quote";
import type { PackageExtra } from "@/features/packages/types/package-details.types";
import { formatUsd } from "@/lib/format";
import { BookingStep } from "./BookingStep";

interface AddOnsStepProps {
  extras: PackageExtra[];
  travelers: number;
  selected: string[];
  onToggle: (id: string) => void;
}

/** What it comes to for this group, when that isn't simply its price. */
function sumFor(extra: PackageExtra, travelers: number): string {
  const quantity = extraQuantity(extra, travelers);
  return quantity === 1 ? "" : `${quantity} ${extra.chargeBy === "ROOM" ? "rooms" : "travelers"}: ${formatUsd(quantity * extra.price)}`;
}

export function AddOnsStep({ extras, travelers, selected, onToggle }: AddOnsStepProps) {
  return (
    <BookingStep number={2} title="Add-Ons & Extra Options" description="Optional upgrades you can customize for your trek">
      <ul className="space-y-2">
        {extras.map((extra) => (
          <li key={extra.id}>
            <label className="flex cursor-pointer flex-wrap items-start gap-x-2 gap-y-1 rounded-[10px] border border-line bg-surface p-4 hover:border-muted has-checked:border-brand has-checked:bg-blush">
              <input type="checkbox" name="addOns" value={extra.id} checked={selected.includes(extra.id)} onChange={() => onToggle(extra.id)} className="mt-0.5 size-4 shrink-0 accent-brand" />
              <span className="min-w-0 grow basis-52">
                <span className="block text-sm text-ink">{extra.name}</span>
                {extra.description && <span className="mt-1.5 block text-xs text-muted">{extra.description}</span>}
              </span>
              <span className="ml-6 whitespace-nowrap sm:ml-0 sm:text-right">
                <strong className="text-lg text-brand">+ {formatUsd(extra.price)}</strong>
                <span className="ml-1 text-xs">{priceUnit(extra)}</span>
                <span className="block text-xs text-muted">{sumFor(extra, travelers)}</span>
              </span>
            </label>
          </li>
        ))}
      </ul>
    </BookingStep>
  );
}
