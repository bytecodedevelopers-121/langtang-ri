"use client";

import { ArrowLeft, CalendarDays, Lock, Users, X } from "lucide-react";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { SeatsLeft } from "@/components/booking/SeatsLeft";
import { routes } from "@/config/routes";
import type { PackageDeparture } from "@/features/packages/types/package-details.types";
import { formatDateRange, formatUsd } from "@/lib/format";

interface MobileBookingBarProps {
  slug: string;
  tripName: string;
  /** The lowest price per person. */
  from: number;
  departures: PackageDeparture[];
}

/** On small screens the booking card scrolls away, so this stays at the bottom while the card is out of view. */
export function MobileBookingBar(props: MobileBookingBarProps) {
  const [isCardInView, setIsCardInView] = useState(true);
  const [isChoosing, setIsChoosing] = useState(false);

  useEffect(() => {
    const card = document.getElementById("book");
    if (!card) return;
    const observer = new IntersectionObserver(([entry]) => setIsCardInView(entry!.isIntersecting));
    observer.observe(card);
    return () => observer.disconnect();
  }, []);

  return (
    <>
      {!isCardInView && (
        <div className="sticky bottom-0 z-30 flex items-center justify-between gap-4 rounded-t-2xl border-t border-line bg-white px-5 pt-3 pb-[calc(0.75rem+env(safe-area-inset-bottom))] shadow-[0_-8px_24px_rgb(15_23_42/0.12)] lg:hidden print:hidden">
          <p className="text-xs text-muted">Starts from<strong className="block font-serif text-xl leading-tight text-brand">{formatUsd(props.from)}</strong></p>
          <button type="button" onClick={() => setIsChoosing(true)} className="h-12 rounded-full bg-brand px-7 font-button text-[15px] text-white hover:bg-brand-dark">Book Now</button>
        </div>
      )}
      {isChoosing && <BookingChoice {...props} onClose={() => setIsChoosing(false)} />}
    </>
  );
}

const option = "flex w-full items-start gap-4 rounded-2xl border border-line p-4 text-left transition-colors hover:border-brand hover:bg-blush disabled:pointer-events-none disabled:opacity-50";

/** First how to travel, then on which departure. */
function BookingChoice({ slug, tripName, departures, onClose }: MobileBookingBarProps & { onClose: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [isPickingDate, setIsPickingDate] = useState(false);
  const open = departures.filter(({ spotsLeft }) => spotsLeft > 0);

  useEffect(() => {
    const element = dialog.current;
    element?.showModal();
    return () => element?.close();
  }, []);

  return (
    <dialog
      ref={dialog}
      aria-label={`Book ${tripName}`}
      // Still open means React only re-ran the effect.
      onClose={(event) => !event.currentTarget.open && onClose()}
      onClick={(event) => event.target === event.currentTarget && dialog.current?.close()}
      className="m-auto max-h-[92dvh] w-[min(520px,calc(100vw-1.5rem))] overflow-y-auto rounded-[20px] bg-white backdrop:bg-ink/70"
    >
      <div className="relative p-6">
        <button type="button" aria-label="Close" onClick={() => dialog.current?.close()} className="absolute top-4 right-4 grid size-10 place-items-center rounded-full bg-blush text-ink hover:bg-blush-deep"><X aria-hidden="true" className="size-5" /></button>
        {isPickingDate ? (
          <>
            <button type="button" onClick={() => setIsPickingDate(false)} className="flex h-10 items-center gap-1.5 text-sm text-muted hover:text-ink"><ArrowLeft aria-hidden="true" className="size-4" />Back</button>
            <h2 className="mt-2 font-display text-2xl text-ink">Choose a departure</h2>
            <ul className="mt-5 space-y-3">
              {open.map(({ startDate, endDate, price, spotsLeft }) => (
                <li key={startDate}>
                  <Link href={routes.book(slug, { departure: startDate })} prefetch={false} className={option}>
                    <CalendarDays aria-hidden="true" strokeWidth={1.5} className="mt-0.5 size-5 shrink-0 text-brand" />
                    <span className="grow">
                      <strong className="block text-ink">{formatDateRange(startDate, endDate)}</strong>
                      <SeatsLeft count={spotsLeft} className="mt-1.5" />
                    </span>
                    <strong className="text-ink">{formatUsd(price)}</strong>
                  </Link>
                </li>
              ))}
            </ul>
          </>
        ) : (
          <>
            <h2 className="pr-12 font-display text-2xl text-ink">How would you like to travel?</h2>
            <p className="mt-1 text-sm text-muted">{tripName}</p>
            <div className="mt-6 space-y-3">
              <button type="button" disabled={open.length === 0} onClick={() => setIsPickingDate(true)} className={option}>
                <Users aria-hidden="true" strokeWidth={1.5} className="mt-0.5 size-6 shrink-0 text-brand" />
                <span>
                  <strong className="block text-ink">Group departure</strong>
                  <span className="text-sm text-muted">{open.length > 0 ? "Join others on one of our fixed dates." : "No departures with free seats at the moment."}</span>
                </span>
              </button>
              <Link href={routes.book(slug, { isPrivate: true })} prefetch={false} className={option}>
                <Lock aria-hidden="true" strokeWidth={1.5} className="mt-0.5 size-6 shrink-0 text-brand" />
                <span>
                  <strong className="block text-ink">Private trip</strong>
                  <span className="text-sm text-muted">Just your party, on the date you choose.</span>
                </span>
              </Link>
            </div>
          </>
        )}
      </div>
    </dialog>
  );
}
