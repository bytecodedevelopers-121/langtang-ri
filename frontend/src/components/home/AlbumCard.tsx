import { Images, Maximize2, UserRound } from "lucide-react";
import Image from "next/image";
import type { TrekAlbum } from "@/features/albums/types/album.types";
import { formatMonth } from "@/lib/format";

export function AlbumCard({ album, onOpen }: { album: TrekAlbum; onOpen: () => void }) {
  const [cover, ...rest] = album.photos;
  const thumbnails = rest.slice(0, 2);
  const remaining = album.photos.length - 1 - thumbnails.length;

  return (
    <article className="relative flex w-full flex-col overflow-hidden rounded-2xl border border-line bg-white">
      <div className="relative h-[280px] shrink-0 bg-line">
        {cover && <Image src={cover.src} alt="" fill sizes="(min-width: 1024px) 424px, (min-width: 768px) 50vw, 88vw" className="object-cover" />}
        <div className="absolute inset-0 bg-linear-to-t from-black/50 to-transparent to-60%" />
        <p className="absolute top-3.5 left-3.5 flex items-center gap-1.5 rounded-full bg-ink/80 px-3 py-1 text-xs text-white">
          <Images aria-hidden="true" className="size-3.5 text-amber" />
          {album.photos.length} Photos
        </p>
        <p className="absolute bottom-3.5 left-3.5 max-w-[calc(100%-172px)] truncate rounded-full bg-white/95 px-3 py-1 text-xs text-ink">{album.trek}</p>
        <div aria-hidden="true" className="absolute right-3.5 bottom-3.5 flex gap-1.5">
          {thumbnails.map((photo) => (
            <Image key={photo.src} src={photo.src} alt="" width={40} height={40} className="size-10 rounded-lg border-2 border-white object-cover" />
          ))}
          {remaining > 0 && (
            <span className="grid size-10 place-items-center rounded-lg border-2 border-white bg-brand-dark text-[11px] font-semibold text-white">+{remaining}</span>
          )}
        </div>
      </div>
      <div className="flex grow flex-col p-6">
        <div className="flex items-center gap-3">
          {album.avatar ? (
            <Image src={album.avatar} alt="" width={40} height={40} className="size-10 rounded-full object-cover" />
          ) : (
            <span className="grid size-10 place-items-center rounded-full bg-blush text-brand"><UserRound aria-hidden="true" className="size-5" /></span>
          )}
          <div>
            <h3 className="font-display text-xl leading-6 font-light text-ink">{album.author}</h3>
            <p className="text-xs text-muted">{[album.country, album.date && formatMonth(album.date)].filter(Boolean).join(" • ")}</p>
          </div>
        </div>
        <p className="mt-3 mb-4 text-sm leading-6">{album.story}</p>
        <button
          type="button"
          onClick={onOpen}
          aria-label={`View all ${album.photos.length} photos from ${album.trek} by ${album.author}`}
          className="mt-auto flex items-center justify-between border-t border-line pt-3 text-xs text-brand after:absolute after:inset-0"
        >
          View All {album.photos.length} Photos
          <Maximize2 aria-hidden="true" className="size-4" />
        </button>
      </div>
    </article>
  );
}
