import { ImagePlus, Trash2 } from "lucide-react";
import Image from "next/image";
import { useRef, useState, type DragEvent } from "react";
import { TextArea } from "@/components/forms/fields";
import { MAX_PHOTOS } from "@/features/albums/api/send-album";
import { shrinkPhoto } from "@/features/albums/lib/shrink-photo";
import { cn } from "@/lib/utils";

export interface AlbumPhoto {
  id: string;
  name: string;
  /** Already made smaller. */
  file: Blob;
  /** Shows it before it is sent. */
  url: string;
  caption: string;
}

interface PhotoPickerProps {
  photos: AlbumPhoto[];
  onChange: (update: (photos: AlbumPhoto[]) => AlbumPhoto[]) => void;
  /** While chosen photos are being made smaller. */
  isReading: boolean;
  onReadingChange: (isReading: boolean) => void;
}

const TYPES = ["image/jpeg", "image/png", "image/webp"];

/** Adds, describes and removes the album's photos. */
export function PhotoPicker({ photos, onChange, isReading, onReadingChange }: PhotoPickerProps) {
  const input = useRef<HTMLInputElement>(null);
  const [isOver, setIsOver] = useState(false);
  const [problem, setProblem] = useState("");

  const add = async (files: File[]) => {
    if (files.length === 0 || isReading) return;
    onReadingChange(true);
    const unreadable: string[] = [];
    const added: AlbumPhoto[] = [];
    const room = MAX_PHOTOS - photos.length;
    // One at a time, so that a phone doesn't run out of memory.
    for (const file of files.slice(0, room)) {
      try {
        if (!TYPES.includes(file.type)) throw new Error("Not a photo type we take");
        const small = await shrinkPhoto(file);
        added.push({ id: crypto.randomUUID(), name: file.name, file: small, url: URL.createObjectURL(small), caption: "" });
      } catch {
        unreadable.push(file.name);
      }
    }
    onChange((current) => [...current, ...added]);
    setProblem(
      [
        unreadable.length > 0 && `We couldn’t use ${unreadable.join(", ")}. Please choose JPG, PNG or WebP photos.`,
        files.length > room && `An album holds ${MAX_PHOTOS} photos, so ${files.length - room} ${files.length - room === 1 ? "was" : "were"} left out.`,
      ].filter(Boolean).join(" "),
    );
    onReadingChange(false);
  };

  const drop = (event: DragEvent) => {
    event.preventDefault();
    setIsOver(false);
    void add([...event.dataTransfer.files]);
  };

  const remove = ({ id, url }: AlbumPhoto) => {
    URL.revokeObjectURL(url);
    onChange((current) => current.filter((photo) => photo.id !== id));
    setProblem("");
    // The button that was pressed is gone.
    input.current?.focus();
  };

  return (
    <>
      <label
        onDragOver={(event) => {
          event.preventDefault();
          setIsOver(true);
        }}
        onDragLeave={() => setIsOver(false)}
        onDrop={drop}
        className={cn(
          "flex cursor-pointer flex-col items-center rounded-3xl border-2 border-dashed border-[#e7d8d6] bg-blush px-4 py-6 text-center hover:border-brand has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-brand",
          isOver && "border-brand",
        )}
      >
        <input
          ref={input}
          type="file"
          multiple
          accept={TYPES.join(",")}
          aria-describedby="photo-rules"
          onChange={(event) => {
            void add([...(event.target.files ?? [])]);
            // So that the same photo can be chosen again after removing it.
            event.target.value = "";
          }}
          className="sr-only"
        />
        <span className="grid size-12 place-items-center rounded-full border border-[#e7d8d6] bg-white text-brand"><ImagePlus aria-hidden="true" strokeWidth={1.5} className="size-6" /></span>
        <span className="mt-2.5 text-lg text-ink">{isReading ? "Adding your photos…" : "Click to upload or drag & drop multiple photos"}</span>
        <span id="photo-rules" className="mt-1 text-xs">JPG, PNG, or WebP · Up to {MAX_PHOTOS} photos</span>
      </label>

      <p role="status" className={cn("text-sm text-brand", problem && "mt-4")}>{problem}</p>

      <ul className="mt-6 space-y-4 empty:hidden">
        {photos.map((photo, index) => (
          <li key={photo.id} className="flex flex-wrap gap-4 rounded-3xl border border-[#e7d8d6] bg-blush p-4 sm:flex-nowrap">
            <Image src={photo.url} alt="" width={96} height={80} unoptimized className="h-20 w-24 shrink-0 rounded-2xl object-cover" />
            <div className="min-w-0 grow basis-52">
              <div className="mb-2 flex items-center justify-between gap-3 text-xs">
                <label htmlFor={photo.id} className="min-w-0 truncate text-brand uppercase">Photo {index + 1} · {photo.name}</label>
                <button type="button" aria-label={`Remove photo ${index + 1}`} onClick={() => remove(photo)} className="flex shrink-0 items-center gap-1.5 py-1 text-muted hover:text-brand">
                  <Trash2 aria-hidden="true" strokeWidth={1.5} className="size-3.5" />Remove
                </button>
              </div>
              <TextArea
                id={photo.id}
                rows={2}
                maxLength={200}
                placeholder="Where was this? A pass, village or elevation"
                value={photo.caption}
                onChange={(event) => onChange((current) => current.map((item) => (item.id === photo.id ? { ...item, caption: event.target.value } : item)))}
                className="[--field-bg:white]"
              />
            </div>
          </li>
        ))}
      </ul>
    </>
  );
}
