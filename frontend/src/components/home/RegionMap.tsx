"use client";

import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { routes } from "@/config/routes";
import { MAP_OUTLINE } from "@/features/regions/data/map-outline";
import { MAP_VIEW_BOX, mapRegions, type MapRegion } from "@/features/regions/data/map-regions";
import { peaks } from "@/features/regions/data/peaks";
import { driftFrom, placeTreks, zoomTo } from "@/features/regions/lib/map-layout";
import { MAP_SIZE, projectToMap } from "@/features/regions/lib/map-projection";
import type { MapTrek } from "@/features/regions/types/map-trek.types";
import { cn } from "@/lib/utils";
import { INTRO_END, INTRO_SPREAD, INTRO_START, TREKS_LEAVE, ZOOM_IN, ZOOM_OUT } from "./map-timing";
import { AllPackagesLink, RegionTreks, TrekFacts } from "./RegionTreks";

const chip = "shrink-0 snap-start rounded-xl border border-white/25 bg-ink/75 px-4 text-left text-sm text-white animate-map-slide motion-reduce:animate-none";
const ease = "ease-[cubic-bezier(0.22,1,0.36,1)]";
const countTreks = (count: number) => (count === 0 ? "No treks yet" : `${count} ${count === 1 ? "trek" : "treks"}`);
/** Western regions rise first. */
const riseDelay = ({ label: [x] }: MapRegion) => INTRO_START + ((x - MAP_SIZE.x) / MAP_SIZE.width) * INTRO_SPREAD;
const summits = peaks.map((peak) => ({ ...peak, ...projectToMap(peak.latitude, peak.longitude) }));

/** `leaving`: its treks are fading. `returning`: the map is zooming back out. */
type View = { slug: string; stage: "open" | "leaving" | "returning" } | null;

/** Nepal by trekking region. Choosing a region zooms in on it and shows its treks. */
export function RegionMap({ treks }: { treks: MapTrek[] }) {
  const [hovered, setHovered] = useState<string | null>(null);
  /** The last region pointed at, so that the tooltip keeps its text as it fades. */
  const [named, setNamed] = useState<MapRegion | null>(null);
  const [view, setView] = useState<View>(null);
  /** Off once a region is opened: coming back must not play the intro again. */
  const [intro, setIntro] = useState(true);
  const root = useRef<HTMLDivElement>(null);
  const backButton = useRef<HTMLButtonElement>(null);
  /** What had focus when the region was opened, so that closing it can go back there. */
  const opener = useRef<HTMLElement | SVGElement | null>(null);
  const returnFocus = useRef(false);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

  const viewed = mapRegions.find(({ slug }) => slug === view?.slug);
  const open = view?.stage === "returning" ? undefined : viewed;
  const leaving = view?.stage === "leaving";
  const pointed = open ? undefined : mapRegions.find(({ slug }) => slug === hovered);
  const raised = open ?? pointed ?? viewed;
  const zoom = open ? zoomTo(open) : { scale: 1, x: 0, y: 0 };
  const zoomTime = { transitionDuration: `${open ? ZOOM_IN : ZOOM_OUT}ms` };
  const treksIn = (slug: string) => treks.filter(({ region }) => region === slug);
  const openTreks = open ? treksIn(open.slug) : [];
  const summit = open && summits.find(({ region }) => region === open.slug);

  const regionsWithTreksFirst = [...mapRegions].sort((a, b) => Number(treksIn(b.slug).length > 0) - Number(treksIn(a.slug).length > 0));

  const point = (region: MapRegion | null) => {
    setHovered(region?.slug ?? null);
    if (region) setNamed(region);
  };
  const show = (slug: string, from: HTMLElement | SVGElement) => {
    clearTimeout(timer.current);
    opener.current = from;
    returnFocus.current = false;
    setHovered(null);
    setIntro(false);
    setView({ slug, stage: "open" });
  };
  const close = () => {
    if (view?.stage !== "open") return;
    const { slug } = view;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    returnFocus.current = true;
    setView({ slug, stage: "leaving" });
    timer.current = setTimeout(
      () => {
        setView({ slug, stage: "returning" });
        timer.current = setTimeout(() => setView(null), still ? 0 : ZOOM_OUT);
      },
      still ? 0 : TREKS_LEAVE,
    );
  };

  useEffect(() => () => clearTimeout(timer.current), []);
  useEffect(() => {
    if (view?.stage === "open") backButton.current?.focus({ preventScroll: true });
    // Not only on "returning": with reduced motion that stage can be over before this runs.
    if (view?.stage === "open" || view?.stage === "leaving" || !returnFocus.current) return;
    returnFocus.current = false;
    const from = opener.current;
    const target = from?.isConnected ? from : root.current?.querySelector<HTMLElement>(`button[data-region="${from?.getAttribute("data-region")}"]`);
    target?.focus({ preventScroll: true });
  }, [view]);

  return (
    <div
      ref={root}
      data-zoomed={open && !leaving ? true : undefined}
      onKeyDown={(event) => event.key === "Escape" && close()}
      className="relative mx-auto w-full max-w-[1045px] lg:w-[min(100%,calc((100svh-245px)*1.753))]"
    >
      <div className="relative z-10 flex h-11 items-center text-white lg:absolute lg:top-0 lg:left-0">
        {open ? (
          <div className={cn("flex animate-map-fade items-center gap-3 transition-opacity duration-200 motion-reduce:animate-none", leaving && "opacity-0")}>
            <button
              ref={backButton}
              type="button"
              onClick={close}
              className="flex items-center gap-2 rounded-full border border-white/30 bg-ink/75 px-4 py-2 font-button text-sm font-semibold transition-colors hover:bg-brand"
            >
              <ArrowLeft aria-hidden="true" className="size-4" />
              All regions
            </button>
            <p aria-live="polite" className="font-display text-xl drop-shadow-md">
              {open.name} <span className="font-sans text-sm text-white/80">{countTreks(openTreks.length)}</span>
              {summit && (
                <span className="hidden font-sans text-sm text-white/80 sm:inline">
                  {" "}
                  · <span aria-hidden="true">▲</span> {summit.name} {summit.elevation.toLocaleString("en-US")} m
                </span>
              )}
            </p>
          </div>
        ) : (
          <p className="text-sm drop-shadow-md lg:hidden">Choose a region to see its treks</p>
        )}
      </div>

      <div className="relative">
        <svg viewBox={MAP_VIEW_BOX} role="group" aria-label="Trekking regions of Nepal" className="h-auto w-full overflow-visible">
          <defs>
            <radialGradient id="map-region-fill" cx="50%" cy="38%" r="70%">
              <stop offset="0%" stopColor="#ee2f38" />
              <stop offset="55%" stopColor="#c81016" />
              <stop offset="100%" stopColor="#8a0a0e" />
            </radialGradient>
            <linearGradient id="map-sweep-light">
              <stop offset="0%" stopColor="#fff" stopOpacity="0" />
              <stop offset="50%" stopColor="#fff" stopOpacity="0.2" />
              <stop offset="100%" stopColor="#fff" stopOpacity="0" />
            </linearGradient>
            <clipPath id="map-country">
              {MAP_OUTLINE.map((line) => (
                <path key={line.slice(0, 40)} d={line} />
              ))}
            </clipPath>
          </defs>

          <g
            className={cn("transition-transform", ease)}
            // The origin is the map's corner, so that `zoom` can be in the same units as the cards.
            style={{
              ...zoomTime,
              transformOrigin: `${MAP_SIZE.x}px ${MAP_SIZE.y}px`,
              transform: `translate(${zoom.x}px, ${zoom.y}px) scale(${zoom.scale})`,
            }}
          >
            {mapRegions.map((region) => {
              const { slug, name, path, highlighted } = region;
              const drift = open && open.slug !== slug ? driftFrom(open, region) : { x: 0, y: 0 };
              return (
                <path
                  key={slug}
                  d={path}
                  role="button"
                  aria-label={name}
                  aria-hidden={open ? true : undefined}
                  tabIndex={open ? -1 : 0}
                  data-region={slug}
                  strokeLinejoin="round"
                  strokeWidth={0.5}
                  style={{ ...zoomTime, transform: `translate(${drift.x}px, ${drift.y}px)`, animationDelay: `${riseDelay(region)}ms` }}
                  onPointerEnter={(event) => event.pointerType === "mouse" && point(region)}
                  onPointerLeave={() => point(null)}
                  onFocus={() => point(region)}
                  onBlur={() => point(null)}
                  onClick={(event) => show(slug, event.currentTarget)}
                  onKeyDown={(event) => {
                    if (event.key !== "Enter" && event.key !== " ") return;
                    event.preventDefault();
                    show(slug, event.currentTarget);
                  }}
                  className={cn(
                    "cursor-pointer stroke-white outline-none transition-[fill,opacity,transform]",
                    ease,
                    intro && "animate-map-rise motion-reduce:animate-none",
                    highlighted ? "fill-brand" : "fill-brand-dark",
                    open && "pointer-events-none",
                    open && open.slug !== slug && "opacity-0",
                    pointed && pointed.slug !== slug && "opacity-75",
                  )}
                />
              );
            })}

            {!open && (
              <g clipPath="url(#map-country)" aria-hidden="true" className="pointer-events-none hidden lg:block">
                <rect
                  x={MAP_SIZE.x - 300}
                  y={MAP_SIZE.y}
                  width={260}
                  height={MAP_SIZE.height}
                  fill="url(#map-sweep-light)"
                  style={{ animationDelay: `${intro ? INTRO_END : ZOOM_OUT}ms` }}
                  className="animate-map-sweep motion-reduce:hidden"
                />
              </g>
            )}

            <g aria-hidden="true" className={cn("pointer-events-none transition-opacity duration-300", open && "opacity-0")}>
              {MAP_OUTLINE.map((line) => (
                <path
                  key={line.slice(0, 40)}
                  d={line}
                  pathLength={1}
                  strokeLinejoin="round"
                  strokeWidth={1.5}
                  className={cn("fill-none stroke-white/90", intro && "animate-map-draw motion-reduce:animate-none")}
                />
              ))}
            </g>

            {/*
              The raised region is a copy on top. Moving the region itself would make it slip from under the pointer,
              and putting it last in the list would lose clicks made as it moves. Its shadow and glow are plain shapes
              because blur filters stutter during the zoom.
            */}
            {raised && (
              <g key={raised.slug} aria-hidden="true" className="pointer-events-none">
                <g className={cn("animate-map-fade transition-opacity duration-300 motion-reduce:animate-none", !open && !pointed && "opacity-0")}>
                  <path d={raised.path} className="fill-black/35" transform={`translate(${2 / zoom.scale} ${9 / zoom.scale})`} />
                  <g className={cn("transition-transform duration-300", ease, pointed && "-translate-y-[5px]")}>
                    <path d={raised.path} strokeLinejoin="round" strokeWidth={16 / zoom.scale} className="fill-none stroke-[#ff5a64]/25" />
                    <path d={raised.path} strokeLinejoin="round" strokeWidth={7 / zoom.scale} className="fill-none stroke-[#ff5a64]/35" />
                    <path d={raised.path} strokeLinejoin="round" strokeWidth={2 / zoom.scale} fill="url(#map-region-fill)" className="stroke-white" />
                  </g>
                </g>
              </g>
            )}
          </g>

          <g aria-hidden="true" className={cn("pointer-events-none hidden transition-opacity duration-300 sm:block", open && "opacity-0")}>
            {summits.map(({ name, x, y }) => (
              <path
                key={name}
                d={`M${x} ${y - 5}l5 8.5h-10z`}
                style={{ animationDelay: `${INTRO_START + 900 + (x - MAP_SIZE.x)}ms` }}
                className={cn("fill-white stroke-ink/70", intro && "animate-map-drop motion-reduce:animate-none")}
              />
            ))}
            {mapRegions.map((region) => {
              const [x, y] = region.label;
              return (
                <g key={region.slug} style={{ animationDelay: `${riseDelay(region) + 500}ms` }} className={cn(intro && "animate-map-fade motion-reduce:animate-none")}>
                  <text x={x} y={y} textAnchor="middle" className="fill-white text-[12px] font-semibold">
                    {region.name}
                  </text>
                  {/* Regions with treks invite a click. */}
                  {treksIn(region.slug).length > 0 && !open && (
                    <>
                      <circle
                        cx={x}
                        cy={y + 14}
                        r={4}
                        style={{ animationDelay: `${(intro ? INTRO_END : ZOOM_OUT) + (x % 7) * 200}ms` }}
                        className="origin-center animate-map-beacon fill-none stroke-white stroke-[1.5] [transform-box:fill-box] motion-reduce:animate-none"
                      />
                      <circle cx={x} cy={y + 14} r={3} className="fill-white" />
                    </>
                  )}
                </g>
              );
            })}
          </g>
        </svg>

        {named && (
          <span
            aria-hidden="true"
            data-map-tooltip={pointed ? "shown" : "hidden"}
            style={{ left: `${((named.label[0] - MAP_SIZE.x) / MAP_SIZE.width) * 100}%`, top: `${((named.label[1] - MAP_SIZE.y) / MAP_SIZE.height) * 100}%` }}
            className={cn(
              "pointer-events-none absolute -mt-6 -translate-x-1/2 -translate-y-full rounded-xl bg-white px-4 py-2 text-center whitespace-nowrap shadow-card transition-[left,top,opacity] duration-300",
              ease,
              !pointed && "opacity-0",
            )}
          >
            <span className="block font-display text-ink">{named.name}</span>
            <span className="block text-xs text-muted">{countTreks(treksIn(named.slug).length)}</span>
          </span>
        )}

        {open && <RegionTreks key={open.slug} treks={placeTreks(openTreks, zoom)} leaving={leaving} />}
      </div>

      {/* Small screens: the map is too small for names and cards, so they go in a row below it. */}
      <div
        key={open?.slug}
        className={cn("scrollbar-none mt-4 flex h-16 snap-x gap-2.5 overflow-x-auto transition-opacity duration-200 lg:hidden", leaving && "opacity-0")}
      >
        {open
          ? openTreks.map(({ slug, name, days, price }, index) => (
              <Link
                key={slug}
                href={routes.package(slug)}
                prefetch={false}
                style={{ animationDelay: `${300 + index * 90}ms` }}
                className={cn(chip, "flex flex-col justify-center")}
              >
                <span className="font-semibold">{name}</span>
                <TrekFacts days={days} price={price} />
              </Link>
            ))
          : regionsWithTreksFirst.map(({ slug, name }, index) => (
              <button
                key={slug}
                type="button"
                data-region={slug}
                onClick={(event) => show(slug, event.currentTarget)}
                style={{ animationDelay: `${Math.min(index, 5) * 60}ms` }}
                className={chip}
              >
                <span className="block font-semibold">{name}</span>
                <span className="block text-xs text-white/75">{countTreks(treksIn(slug).length)}</span>
              </button>
            ))}
        {open && openTreks.length === 0 && <AllPackagesLink className={cn(chip, "flex items-center")} />}
      </div>
    </div>
  );
}
