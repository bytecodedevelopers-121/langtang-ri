import { CirclePlus } from "lucide-react";
import { priceUnit } from "@/features/bookings/lib/quote";
import type { PackageExtra } from "@/features/packages/types/package-details.types";
import { formatUsd } from "@/lib/format";

/** The paid add-ons that can be ticked while booking. */
export function OptionalExtras({ extras }: { extras: PackageExtra[] }) {
  return (
    <section id="extras" className="lg:scroll-mt-3">
      <h2 className="font-display text-[32px] leading-tight text-ink">Optional Add-Ons</h2>
      <p className="mt-3 leading-[26px]">Make the trip your own. You can choose these when you book.</p>
      <ul className="mt-6 grid gap-4 sm:grid-cols-2">
        {extras.map((extra) => (
          <li key={extra.id} className="flex min-w-0 flex-col rounded-xl border border-line bg-surface p-5">
            <h3 className="flex gap-2.5 text-ink"><CirclePlus aria-hidden="true" strokeWidth={1.5} className="mt-0.5 size-5 shrink-0 text-brand" /><span className="min-w-0 break-words">{extra.name}</span></h3>
            {extra.description && <p className="mt-2 text-sm leading-6 break-words text-muted">{extra.description}</p>}
            <p className="mt-auto pt-3"><strong className="text-lg text-brand">+ {formatUsd(extra.price)}</strong><span className="ml-1 text-sm text-muted">{priceUnit(extra)}</span></p>
          </li>
        ))}
      </ul>
    </section>
  );
}
