import { ImageIcon, UserRound } from "lucide-react";
import Image from "next/image";
import { formatMonth } from "@/lib/format";
import type { AlbumPhoto } from "./PhotoPicker";

interface AlbumPreviewProps {
  name: string;
  country: string;
  trekName: string;
  trekMonth: string;
  story: string;
  photos: AlbumPhoto[];
}

/** How the album will look, filled in while typing. */
export function AlbumPreview({ name, country, trekName, trekMonth, story, photos }: AlbumPreviewProps) {
  const cover = photos[0];
  const place = [country, trekMonth && formatMonth(trekMonth)].filter(Boolean).join(" · ");
  const notes = photos.flatMap(({ id, caption }, index) => (caption.trim() ? [{ id, caption, number: index + 1 }] : []));

  return (
    <section aria-label="Album preview" className="rounded-3xl border border-[#e7d8d6] bg-white p-6">
      <div className="flex justify-between gap-4 text-xs">
        <h2 className="text-brand uppercase">Live Album Preview</h2>
        <p>{photos.length} {photos.length === 1 ? "Photo" : "Photos"}</p>
      </div>
      <div className="mt-4 border border-[#e7d8d6]">
        <div className="relative grid h-[213px] place-items-center bg-blush text-muted">
          {cover ? <Image src={cover.url} alt="" fill unoptimized className="object-cover" /> : <p className="flex flex-col items-center gap-2 text-sm"><ImageIcon aria-hidden="true" strokeWidth={1.5} className="size-8" />Your first photo is the cover</p>}
          {trekName && <p className="absolute bottom-3 left-3 max-w-[calc(100%-24px)] truncate rounded-full bg-white px-3 py-1 text-xs text-ink">{trekName}</p>}
        </div>
        <div className="p-5">
          <div className="flex items-center gap-2">
            <span className="grid size-10 shrink-0 place-items-center rounded-full bg-blush text-brand"><UserRound aria-hidden="true" className="size-5" /></span>
            <div className="min-w-0">
              <p className="truncate text-lg leading-6 text-ink">{name || "Your name"}</p>
              {place && <p className="truncate text-xs">{place}</p>}
            </div>
          </div>
          <p className="mt-2 text-sm leading-6 break-words">{story || "Your story shows here."}</p>
          {notes.length > 0 && (
            <ul className="mt-3 space-y-2 border-t border-[#e7d8d6] pt-3 text-xs">
              {notes.map(({ id, caption, number }) => (
                <li key={id} className="flex gap-2.5"><span className="text-brand">#{number}</span><span className="min-w-0 break-words">{caption}</span></li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </section>
  );
}
