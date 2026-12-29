"use client";

import Image from "next/image";
import { useState } from "react";
import { ArrowIcon } from "@/components/ui/ArrowIcon";
import { PhotoViewer } from "@/components/ui/PhotoViewer";
import { cn } from "@/lib/utils";

/** One large photo with up to three below it. Any of them opens the full-screen viewer. */
export function VehicleGallery({ vehicle, photos }: { vehicle: string; photos: string[] }) {
  const [openIndex, setOpenIndex] = useState<number | null>(null);

  if (photos.length === 0) return null;
  return (
    <>
      <div className="relative mt-7">
        <ul className="grid grid-cols-3 gap-3 sm:gap-6">
          {photos.map((src, index) => (
            <li key={index} className={cn(index === 0 && "col-span-3")}>
              <button
                type="button"
                aria-haspopup="dialog"
                aria-label={`${vehicle}: open photo ${index + 1} of ${photos.length}`}
                onClick={() => setOpenIndex(index)}
                className={cn("group relative block w-full overflow-hidden rounded-[20px] bg-line", index === 0 ? "aspect-[977/437]" : "aspect-[310/257]")}
              >
                <Image
                  src={src}
                  alt=""
                  fill
                  sizes={index === 0 ? "(min-width: 1024px) 977px, 100vw" : "(min-width: 1024px) 310px, 33vw"}
                  className="object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                />
              </button>
            </li>
          ))}
        </ul>
        {/* On the last photo, or under the photos on phones, where it would cover one. */}
        <button
          type="button"
          aria-haspopup="dialog"
          aria-label={`View all photos: ${vehicle}`}
          onClick={() => setOpenIndex(0)}
          className="mt-4 ml-auto flex h-[58px] items-center gap-1.5 rounded-full bg-surface px-[30px] font-button text-[15px] text-brand ring-1 ring-line transition-colors hover:bg-white md:absolute md:right-[26px] md:bottom-[21px] md:mt-0 md:ring-0"
        >
          View All Photos
          <ArrowIcon />
        </button>
      </div>

      {openIndex !== null && (
        <PhotoViewer
          label={`Photos: ${vehicle}`}
          photos={photos.map((src, index) => ({ src, title: vehicle, alt: `${vehicle}, photo ${index + 1}` }))}
          startIndex={openIndex}
          onClose={() => setOpenIndex(null)}
        />
      )}
    </>
  );
}
