"use client";

import { Play } from "lucide-react";
import Image from "next/image";
import { useState } from "react";
import { FullScreenDialog } from "@/components/ui/FullScreenDialog";
import type { VideoTestimonial } from "@/features/testimonials/types/testimonial.types";
import { cn } from "@/lib/utils";

/** Only the picture loads with the page. YouTube's player loads when someone presses play. */
export function VideoGrid({ videos }: { videos: VideoTestimonial[] }) {
  const [playing, setPlaying] = useState<VideoTestimonial | null>(null);

  return (
    <>
      <ul className="grid gap-x-6 gap-y-8 md:grid-cols-2">
        {videos.map((video) => (
          <li key={video.id}>
            <button
              type="button"
              aria-haspopup="dialog"
              aria-label={`Play the video from ${video.name}, ${video.role}`}
              onClick={() => setPlaying(video)}
              className="group relative block aspect-[648/373] w-full overflow-hidden rounded-[20px] bg-line"
            >
              <Image
                src={video.posterUrl}
                alt=""
                fill
                sizes="(min-width: 768px) 50vw, 100vw"
                className="object-cover transition-transform duration-500 group-hover:scale-[1.03]"
              />
              <span className="absolute inset-0 bg-black/30" />
              <span className="absolute inset-0 m-auto grid size-[70px] place-items-center rounded-full bg-surface text-brand transition-transform group-hover:scale-110">
                <Play aria-hidden="true" className="ml-1 size-7 fill-current" />
              </span>
              <span className="absolute inset-x-0 bottom-0 bg-linear-to-t from-black/70 to-transparent px-5 pt-10 pb-4 text-left text-white">
                <span className="font-display text-lg">{video.name}</span> <span className="text-sm">{video.role}</span>
              </span>
            </button>
          </li>
        ))}
      </ul>

      {playing && (
        <FullScreenDialog
          label={`Video from ${playing.name}`}
          heading={<span className="font-display text-xl">{playing.name}</span>}
          closeLabel="Close video"
          onClose={() => setPlaying(null)}
        >
          <div className="my-4 grid min-h-0 grow place-items-center [container-type:size]">
            <iframe
              src={`https://www.youtube-nocookie.com/embed/${playing.youtubeId}?autoplay=1&rel=0&playsinline=1`}
              title={`Video from ${playing.name}`}
              allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
              allowFullScreen
              className={cn("rounded-xl bg-black", playing.isPortrait ? "aspect-[9/16] w-[min(100cqw,56.25cqh)]" : "aspect-video w-[min(100cqw,177.78cqh)]")}
            />
          </div>
        </FullScreenDialog>
      )}
    </>
  );
}
