import type { ReactNode } from "react";

interface BookingStepProps {
  number: number;
  title: string;
  description?: string;
  aside?: ReactNode;
  children: ReactNode;
}

/** One numbered box of the booking form. */
export function BookingStep({ number, title, description, aside, children }: BookingStepProps) {
  const id = `booking-step-${number}`;
  return (
    <section aria-labelledby={id} className="rounded-xl border border-line bg-white p-4 sm:p-6">
      <div className="flex flex-wrap items-center gap-2 border-b border-line pb-4">
        <span aria-hidden="true" className="grid size-8 shrink-0 place-items-center rounded-full bg-brand text-xs text-white">0{number}</span>
        <div className="min-w-0 grow basis-48">
          <h2 id={id} className="font-display text-xl font-light text-ink">{title}</h2>
          {description && <p className="mt-1 text-sm">{description}</p>}
        </div>
        {aside}
      </div>
      <div className="pt-4">{children}</div>
    </section>
  );
}
