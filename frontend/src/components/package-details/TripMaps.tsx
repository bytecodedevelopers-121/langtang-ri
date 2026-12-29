"use client";

import { ArrowRight } from "lucide-react";
import Image from "next/image";
import { useState } from "react";
import { PhotoViewer } from "@/components/ui/PhotoViewer";
import { RichText } from "@/components/ui/RichText";
import type { TripMap } from "@/features/packages/types/package-details.types";
import { cn } from "@/lib/utils";

/** The map pictures of a package. Each opens full screen, where the small print can be read. */
export function TripMaps({ maps, tripName }: { maps: TripMap[]; tripName: string }) {
  const [opened, setOpened] = useState<number | null>(null);

  return (
    <section id="trip-map" className="lg:scroll-mt-3">
      <h2 className="font-display text-[32px] leading-tight text-ink">Trek Route Map</h2>
      <p className="mt-3 leading-[26px] tracking-[0.025em]">The route of the {tripName}.</p>
      <div className={cn("mt-6 grid items-start gap-5", maps.length > 1 && "sm:grid-cols-2")}>
        {maps.map(({ title, imageUrl }, index) => (
          <button
            key={index}
            type="button"
            onClick={() => setOpened(index)}
            className="group block w-full overflow-hidden rounded-2xl border border-line bg-white text-left shadow-card transition-shadow hover:shadow-lg"
          >
            {/* A fixed frame, so that nothing below moves when the map loads. The whole map is shown, whatever its shape. */}
            <Image src={imageUrl} alt={`Map: ${title}`} width={1730} height={1440} sizes="(min-width: 1024px) 866px, 100vw" className="aspect-3/2 w-full bg-surface object-contain" />
            <span className="flex items-center justify-between gap-3 px-4 py-3 text-[15px] font-bold text-ink">
              <span className="min-w-0 break-words">{title}</span>
              <span className="inline-flex shrink-0 items-center gap-1.5 text-brand print:hidden">View map<ArrowRight aria-hidden="true" className="size-4 transition-transform group-hover:translate-x-1" /></span>
            </span>
          </button>
        ))}
      </div>
      {opened !== null && (
        <PhotoViewer
          label="Trip maps"
          noun="map"
          startIndex={opened}
          photos={maps.map(({ title, imageUrl, description }) => ({ src: imageUrl, alt: `Map: ${title}`, title, caption: description && <RichText html={description} /> }))}
          onClose={() => setOpened(null)}
        />
      )}
    </section>
  );
}
