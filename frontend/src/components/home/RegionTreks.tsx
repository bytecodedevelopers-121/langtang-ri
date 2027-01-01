import Link from "next/link";
import { useState, type CSSProperties } from "react";
import { routes } from "@/config/routes";
import { CARD, type PlacedTrek } from "@/features/regions/lib/map-layout";
import { MAP_SIZE } from "@/features/regions/lib/map-projection";
import { formatUsd } from "@/lib/format";
import { cn } from "@/lib/utils";
import { TREKS_DELAY, TREK_STAGGER } from "./map-timing";

const percent = (value: number, of: number) => `${(value / of) * 100}%`;

export function TrekFacts({ days, price }: { days: number; price: number }) {
  return (
    <span className="block text-xs whitespace-nowrap text-white/75">
      {days} {days === 1 ? "day" : "days"} · from {formatUsd(price)}
    </span>
  );
}

export function AllPackagesLink({ className, style }: { className?: string; style?: CSSProperties }) {
  return (
    <Link href={routes.packages} prefetch={false} className={className} style={style}>
      No packages here yet. See all packages
    </Link>
  );
}

const startOf = (index: number) => TREKS_DELAY + index * TREK_STAGGER;
const delay = (ms: number) => ({ animationDelay: `${ms}ms` });

/** Pins on an opened region and, on large screens, a card for each one. Each pin drops, draws a line, and the card slides out of its end. */
export function RegionTreks({ treks, leaving, onChoose }: { treks: PlacedTrek[]; leaving: boolean; onChoose: (slug: string) => void }) {
  const [active, setActive] = useState<string | null>(null);

  return (
    <div className={cn("pointer-events-none absolute inset-0 transition-opacity duration-200", leaving && "opacity-0")}>
      <svg viewBox={`0 0 ${MAP_SIZE.width} ${MAP_SIZE.height}`} aria-hidden="true" className="absolute inset-0 size-full overflow-visible">
        {treks.map(({ trek, pin, card, side }, index) => (
          <line
            key={trek.slug}
            x1={pin.x}
            y1={pin.y}
            x2={side === "left" ? card.x + CARD.width : card.x}
            y2={card.y + CARD.height / 2}
            pathLength={1}
            style={delay(startOf(index) + 250)}
            className={cn(
              "hidden animate-map-line transition-[stroke,stroke-width] motion-reduce:animate-none lg:block",
              active === trek.slug ? "stroke-white stroke-[2.5]" : "stroke-white/65 stroke-[1.5]",
            )}
          />
        ))}
        {treks.map(({ trek, pin }, index) => (
          <g key={trek.slug} style={delay(startOf(index))} className="animate-map-drop motion-reduce:animate-none">
            <circle
              cx={pin.x}
              cy={pin.y}
              r={8}
              style={delay(startOf(index) + 450)}
              className="origin-center animate-map-beacon fill-none stroke-white stroke-2 [r:18px] [transform-box:fill-box] motion-reduce:animate-none lg:[r:8px]"
            />
            <circle
              cx={pin.x}
              cy={pin.y}
              r={7}
              className={cn("stroke-white stroke-[6] transition-colors [r:15px] lg:stroke-[3] lg:[r:7px]", active === trek.slug ? "fill-white" : "fill-ink")}
            />
          </g>
        ))}
      </svg>

      <ul className="hidden lg:block">
        {treks.map(({ trek, card, side }, index) => (
          <li
            key={trek.slug}
            style={
              {
                left: percent(card.x, MAP_SIZE.width),
                top: percent(card.y, MAP_SIZE.height),
                width: percent(CARD.width, MAP_SIZE.width),
                height: percent(CARD.height, MAP_SIZE.height),
                "--map-slide": side === "left" ? "32px" : "-32px",
                ...delay(startOf(index) + 500),
              } as CSSProperties
            }
            className="absolute animate-map-slide motion-reduce:animate-none"
          >
            <Link
              href={routes.package(trek.slug)}
              prefetch={false}
              onNavigate={(event) => {
                event.preventDefault();
                onChoose(trek.slug);
              }}
              onPointerEnter={() => setActive(trek.slug)}
              onPointerLeave={() => setActive(null)}
              onFocus={() => setActive(trek.slug)}
              onBlur={() => setActive(null)}
              className={cn(
                "flex h-full flex-col justify-center rounded-xl border border-l-4 border-white/25 border-l-brand bg-ink/90 px-3 text-white transition-[background-color,border-color,translate] duration-200 hover:-translate-y-0.5 hover:border-white/60 hover:border-l-brand hover:bg-ink xl:px-4",
                !leaving && "pointer-events-auto",
              )}
            >
              <span className="truncate text-[13px] font-semibold xl:text-sm">{trek.name}</span>
              <TrekFacts days={trek.days} price={trek.price} />
            </Link>
          </li>
        ))}
      </ul>

      {treks.length === 0 && (
        <AllPackagesLink
          style={delay(TREKS_DELAY)}
          className="pointer-events-auto absolute top-1/2 right-0 hidden animate-map-slide rounded-xl border border-white/25 bg-ink/90 px-5 py-4 text-sm text-white hover:bg-ink motion-reduce:animate-none lg:block"
        />
      )}
    </div>
  );
}
