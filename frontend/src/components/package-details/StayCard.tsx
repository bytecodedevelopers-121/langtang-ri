"use client";

import { BedDouble, ChevronLeft, ChevronRight, CircleCheck, Flag, MapPin } from "lucide-react";
import Image from "next/image";
import { useState } from "react";
import { RichText, RichTextItem } from "@/components/ui/RichText";
import type { RouteStop } from "@/features/packages/types/package-details.types";
import { cn } from "@/lib/utils";

const arrow = "absolute top-1/2 grid size-7 -translate-y-1/2 place-items-center rounded-full bg-white/90 text-ink hover:bg-white";

export function StayCard({ stop }: { stop: RouteStop }) {
  const { stay } = stop;
  const [index, setIndex] = useState(0);
  const photo = stay.photos[index];
  const count = stay.photos.length;
  const day = `Day ${String(stop.day).padStart(2, "0")}`;

  return (
    <section aria-label={`${day}: ${stay.name || stop.name}`} className="rounded-2xl border border-line bg-white p-2.5 shadow-card in-data-photo:border-l-4 in-data-photo:border-white/25 in-data-photo:border-l-brand in-data-photo:bg-ink/75 in-data-photo:text-white/85">
      <div className={cn("relative overflow-hidden rounded-xl bg-ink text-xs text-white", count > 0 ? "h-40" : "h-11")}>
        {photo && <Image src={photo.src} alt="" fill sizes="(min-width: 1024px) 400px, 100vw" className="object-cover" />}
        <div className="absolute inset-0 bg-linear-to-t from-ink/80 via-transparent to-ink/20" />
        <p className="absolute top-2.5 left-2.5 flex items-center gap-1.5 rounded-full bg-brand px-2.5 py-0.5">
          <BedDouble aria-hidden="true" className="size-3" />
          {day} • Stay
        </p>
        <p className="absolute top-2.5 right-2.5 rounded-full bg-brand px-2.5 py-0.5">{stop.altitude.toLocaleString("en-US")}m</p>
        {count > 1 && (
          <>
            <button type="button" aria-label="Previous photo" onClick={() => setIndex((index + count - 1) % count)} className={cn(arrow, "left-2")}>
              <ChevronLeft aria-hidden="true" className="size-4" />
            </button>
            <button type="button" aria-label="Next photo" onClick={() => setIndex((index + 1) % count)} className={cn(arrow, "right-2")}>
              <ChevronRight aria-hidden="true" className="size-4" />
            </button>
            <div className="absolute right-2.5 bottom-2 flex gap-1.5">
              {stay.photos.map(({ src, caption }, position) => (
                <button
                  key={`${src}-${position}`}
                  type="button"
                  aria-label={`Show photo: ${caption}`}
                  aria-pressed={position === index}
                  onClick={() => setIndex(position)}
                  className={cn("relative h-6 w-8 overflow-hidden rounded-[3px] border-2", position === index ? "border-[#c96a2b]" : "border-white/60 hover:border-white")}
                >
                  <Image src={src} alt="" fill sizes="32px" className="object-cover" />
                </button>
              ))}
            </div>
          </>
        )}
        <p aria-live="polite" className="absolute bottom-3 left-2.5">{photo?.caption}</p>
      </div>

      <div className="px-1.5 pt-3 pb-2 text-xs">
        <div className="flex flex-wrap items-baseline justify-between gap-x-3">
          <h2 className="text-lg text-ink in-data-photo:text-white">{stay.name || stop.name}</h2>
          {stay.walk && <p className="text-brand-dark in-data-photo:text-red-300">{stay.walk}</p>}
        </div>
        <div className="mt-1 flex flex-wrap items-center justify-between gap-x-3 gap-y-1">
          {stay.name && stay.name !== stop.name && <p className="flex items-center gap-1.5"><MapPin aria-hidden="true" strokeWidth={1.5} className="size-3.5 text-brand in-data-photo:text-red-300" />{stop.name}</p>}
          <p className="text-brand in-data-photo:text-red-300">{stay.amenities.join(" • ")}</p>
        </div>
        <RichText html={stay.description} className="mt-5 min-h-12 leading-4" />
        {stay.highlights.length > 0 && <div className="mt-4 rounded-xl border border-line bg-surface px-4 py-2.5 in-data-photo:border-white/15 in-data-photo:bg-white/5">
          <h3 className="flex items-center gap-2 font-bold text-ink uppercase in-data-photo:text-white"><Flag aria-hidden="true" className="size-3 text-brand in-data-photo:text-red-300" />{day} Highlights</h3>
          <ul className="mt-1.5 space-y-1">
            {stay.highlights.map((item) => (
              <li key={item} className="flex items-start gap-2"><CircleCheck aria-hidden="true" className="mt-px size-3.5 shrink-0 text-brand in-data-photo:text-red-300" /><RichTextItem html={item} /></li>
            ))}
          </ul>
        </div>}
      </div>
    </section>
  );
}
