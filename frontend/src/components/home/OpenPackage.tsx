"use client";

import { ArrowLeft } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { PackageHero } from "@/components/package-details/PackageHero";
import { ButtonLink } from "@/components/ui/Button";
import { routes } from "@/config/routes";
import { packageTitle } from "@/features/packages/lib/package-title";
import type { PackageHeroData } from "@/features/packages/types/package-hero.types";
import type { MapTrek } from "@/features/regions/types/map-trek.types";
import { cn } from "@/lib/utils";
import { ZOOM_OUT } from "./map-timing";

interface OpenPackageProps {
  trek: MapTrek;
  /** Name of the region to go back to. */
  regionName: string;
  /** The point it grows out of: the card that was clicked. */
  origin: string;
  /** It is shrinking back into the card. */
  leaving: boolean;
  onBack: () => void;
}

/** A package opened on the hero map: its route and stays, straight on the photo. */
export function OpenPackage({ trek, regionName, origin, leaving, onBack }: OpenPackageProps) {
  const { slug } = trek;
  const router = useRouter();
  const root = useRef<HTMLDivElement>(null);
  const backButton = useRef<HTMLButtonElement>(null);
  const [data, setData] = useState<PackageHeroData | null>(null);

  useEffect(() => {
    backButton.current?.focus({ preventScroll: true });
    // On a phone the card may have been clicked with the top of the hero out of view.
    const hero = root.current?.closest("main > section");
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (hero && hero.getBoundingClientRect().top < 0) hero.scrollIntoView({ behavior: still ? "auto" : "smooth" });
  }, []);

  useEffect(() => {
    const request = new AbortController();
    fetch(`/api/packages/${encodeURIComponent(slug)}/hero`, { signal: request.signal })
      .then((response) => {
        if (!response.ok) throw new Error(`Open package: ${response.status}`);
        return response.json() as Promise<PackageHeroData>;
      })
      .then(setData)
      // Without its content, the full page is the next best thing.
      .catch(() => !request.signal.aborted && router.push(routes.package(slug)));
    return () => request.abort();
  }, [slug, router]);

  return (
    <div
      ref={root}
      role="group"
      aria-label={packageTitle(trek)}
      // Turns the parts it shares with the package page light, for the photo behind them.
      data-photo
      inert={leaving}
      onKeyDown={(event) => event.key === "Escape" && onBack()}
      style={{ transformOrigin: origin, transitionDuration: `${ZOOM_OUT}ms` }}
      className={cn(
        "z-10 col-start-1 row-start-1 flex min-w-0 animate-map-zoom flex-col text-white transition-[scale,opacity] ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:animate-none motion-reduce:transition-none",
        // Out of the flow, so that the hero is back to its own height while the map returns.
        leaving && "absolute inset-x-0 top-0 scale-50 opacity-0",
      )}
    >
      <div className="flex flex-wrap items-center gap-x-4 gap-y-3">
        <button
          ref={backButton}
          type="button"
          onClick={onBack}
          className="flex items-center gap-2 rounded-full border border-white/30 bg-ink/75 px-4 py-2 font-button text-sm font-semibold transition-colors hover:bg-brand"
        >
          <ArrowLeft aria-hidden="true" className="size-4" />
          <span><span className="sr-only">Back to </span>{regionName}</span>
        </button>
        <h2 className="min-w-0 font-display text-2xl leading-tight break-words drop-shadow-md md:text-3xl">{packageTitle(trek)}</h2>
      </div>
      <div className="mt-6 lg:my-auto lg:pt-4">
        {data ? (
          <PackageHero {...data} action={<ButtonLink href={routes.package(slug)} arrow className="w-full">View Details</ButtonLink>} />
        ) : (
          <p role="status" className="animate-map-fade py-24 text-center text-sm drop-shadow-md [animation-delay:600ms]">Loading package…</p>
        )}
      </div>
    </div>
  );
}
