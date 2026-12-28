"use client";

import { Maximize2 } from "lucide-react";
import Image from "next/image";
import { useState } from "react";
import { PhotoViewer } from "@/components/ui/PhotoViewer";
import type { CompanyDocument } from "@/features/company-documents/types/company-document.types";
import { cn } from "@/lib/utils";

const VARIANTS = {
  /** Portrait scans, four across, with the name underneath. */
  document: {
    noun: "document",
    label: "Company documents",
    grid: "gap-y-12 min-[480px]:grid-cols-2 lg:grid-cols-4",
    frame: "aspect-[312/402]",
    image: "object-contain",
    sizes: "(min-width: 1024px) 312px, (min-width: 480px) 50vw, 100vw",
  },
  /** Landscape certificates, three across, with the name on the image. */
  award: {
    noun: "award",
    label: "Awards",
    grid: "gap-y-[30px] sm:grid-cols-2 lg:grid-cols-3",
    frame: "aspect-[424/278]",
    image: "object-cover",
    sizes: "(min-width: 1024px) 424px, (min-width: 640px) 50vw, 100vw",
  },
} as const;

interface DocumentGridProps {
  documents: CompanyDocument[];
  variant?: keyof typeof VARIANTS;
}

export function DocumentGrid({ documents, variant = "document" }: DocumentGridProps) {
  const [openIndex, setOpenIndex] = useState<number | null>(null);
  const { noun, label, grid, frame, image, sizes } = VARIANTS[variant];
  const isAward = variant === "award";

  return (
    <>
      <ul className={cn("grid gap-x-6", grid)}>
        {documents.map((document, index) => (
          <li key={document.id}>
            <button type="button" aria-haspopup="dialog" onClick={() => setOpenIndex(index)} className="group block w-full rounded-[20px] text-center">
              <span className={cn("relative block overflow-hidden rounded-[20px] bg-[#f2f2f2] ring-1 ring-line", frame)}>
                <Image
                  src={document.imageUrl}
                  alt=""
                  fill
                  sizes={sizes}
                  className={cn("transition-transform duration-500 group-hover:scale-[1.03]", image)}
                />
                <span className="absolute inset-x-0 bottom-0 flex min-h-[74px] items-end justify-between gap-4 bg-linear-to-t from-black/80 to-transparent px-5 pt-6 pb-4 text-left text-sm text-white">
                  {isAward ? <span className="line-clamp-2 min-w-0 text-base break-words">{document.title}</span> : <span aria-hidden="true">View document</span>}
                  <Maximize2 aria-hidden="true" className="size-5 shrink-0" />
                </span>
              </span>
              {!isAward && <span className="mt-5 block font-bold break-words text-ink">{document.title}</span>}
            </button>
          </li>
        ))}
      </ul>

      {openIndex !== null && (
        <PhotoViewer
          label={label}
          noun={noun}
          photos={documents.map(({ title, imageUrl }) => ({ src: imageUrl, title, alt: `Scan of ${title}` }))}
          startIndex={openIndex}
          onClose={() => setOpenIndex(null)}
        />
      )}
    </>
  );
}
