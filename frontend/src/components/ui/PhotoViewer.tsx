"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import Image from "next/image";
import { useState, type ReactNode } from "react";
import { FullScreenDialog, dialogControl } from "./FullScreenDialog";

export interface ViewerPhoto {
  src: string;
  alt: string;
  title: string;
  /** Shown under the photo. */
  caption?: ReactNode;
}

interface PhotoViewerProps {
  /** Names the dialog for screen readers. */
  label: string;
  photos: ViewerPhoto[];
  startIndex?: number;
  /** What one item is called in the button names, e.g. "photo". */
  noun?: string;
  onClose: () => void;
}

/** Full-screen image viewer with previous and next. */
export function PhotoViewer({ label, photos, startIndex = 0, noun = "photo", onClose }: PhotoViewerProps) {
  const [index, setIndex] = useState(startIndex);
  const count = photos.length;
  const photo = photos[index]!;
  const move = (by: number) => setIndex((current) => (current + by + count) % count);

  return (
    <FullScreenDialog
      label={label}
      closeLabel={`Close ${noun}s`}
      onClose={onClose}
      onKeyDown={(event) => {
        if (event.key === "ArrowLeft") move(-1);
        if (event.key === "ArrowRight") move(1);
      }}
      heading={
        <>
          <span className="font-display text-xl">{photo.title}</span>{" "}
          <span className="ml-3 text-sm whitespace-nowrap text-slate-300">{index + 1} of {count}</span>
        </>
      }
    >
      <div className="relative my-4 grow">
        <Image key={photo.src} src={photo.src} alt={photo.alt} fill sizes="100vw" className="object-contain" />
      </div>
      {photo.caption && <div className="mb-4 text-center text-sm break-words">{photo.caption}</div>}
      {count > 1 && (
        <div className="flex justify-center gap-4">
          <button type="button" aria-label={`Previous ${noun}`} onClick={() => move(-1)} className={dialogControl}><ChevronLeft aria-hidden="true" /></button>
          <button type="button" aria-label={`Next ${noun}`} onClick={() => move(1)} className={dialogControl}><ChevronRight aria-hidden="true" /></button>
        </div>
      )}
    </FullScreenDialog>
  );
}
