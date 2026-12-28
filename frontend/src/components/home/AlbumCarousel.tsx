"use client";

import { ArrowLeft, ArrowRight } from "lucide-react";
import { useState } from "react";
import { SectionHeading } from "@/components/ui/SectionHeading";
import type { TrekAlbum } from "@/features/albums/types/album.types";
import { useScrollCarousel } from "@/hooks/useScrollCarousel";
import { AlbumCard } from "./AlbumCard";
import { AlbumViewer } from "./AlbumViewer";

const pagerButton =
  "grid size-11 place-items-center rounded-full bg-brand text-white transition-colors hover:bg-brand-dark disabled:border disabled:border-line disabled:bg-white disabled:text-muted";

export function AlbumCarousel({ albums }: { albums: TrekAlbum[] }) {
  const { ref, index, stops, visible, goTo } = useScrollCarousel<HTMLUListElement>();
  const [open, setOpen] = useState<TrekAlbum | null>(null);
  const last = Math.min(index + visible, albums.length);

  return (
    <>
      <div className="flex flex-wrap items-end justify-between gap-6">
        <SectionHeading title="Images from the Trek" align="left">
          Explore curated photo albums shared by our trekkers across the Himalayas. Click any album to view all expedition photos and stories.
        </SectionHeading>
        <div className="flex items-center gap-3">
          <p aria-live="polite" className="mr-1 text-xs">
            Showing {last > index + 1 ? `${index + 1}–${last}` : last} of {albums.length} Albums
          </p>
          <button type="button" aria-label="Previous albums" disabled={index === 0} onClick={() => goTo(index - 1)} className={pagerButton}>
            <ArrowLeft aria-hidden="true" className="size-5" />
          </button>
          <button type="button" aria-label="Next albums" disabled={index >= stops - 1} onClick={() => goTo(index + 1)} className={pagerButton}>
            <ArrowRight aria-hidden="true" className="size-5" />
          </button>
        </div>
      </div>

      <ul ref={ref} tabIndex={0} aria-label="Photo albums" className="scrollbar-none relative mt-12 flex snap-x snap-mandatory gap-6 overflow-x-auto">
        {albums.map((album) => (
          <li key={album.id} className="flex w-[88%] shrink-0 snap-start md:w-[calc((100%-24px)/2)] lg:w-[calc((100%-48px)/3)]">
            <AlbumCard album={album} onOpen={() => setOpen(album)} />
          </li>
        ))}
      </ul>

      {open && <AlbumViewer album={open} onClose={() => setOpen(null)} />}
    </>
  );
}
