"use client";

import { useEffect, useRef, useState } from "react";
import type { PackageSection } from "@/features/packages/lib/package-sections";
import { cn } from "@/lib/utils";

/** How far from the top of the screen a section counts as the one being read: just below this bar. */
const READING_LINE = 110;
/** The height of the site's header, which makes way for this bar. */
const HEADER = 70;

/** Links to the page's sections. Takes the place of the site's header while the sections are on screen, and marks the one being read. */
export function SectionNav({ sections }: { sections: PackageSection[] }) {
  const bar = useRef<HTMLElement>(null);
  const list = useRef<HTMLUListElement>(null);
  const [current, setCurrent] = useState<string>();
  const [isActive, setIsActive] = useState(false);

  useEffect(() => {
    const update = () => {
      setCurrent(sections.findLast(({ id }) => (document.getElementById(id)?.getBoundingClientRect().top ?? Infinity) <= READING_LINE)?.id);
      const place = bar.current?.getBoundingClientRect();
      setIsActive(place !== undefined && place.top <= HEADER && place.bottom > 0);
    };
    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, [sections]);

  // On a phone the links don't all fit, so the marked one is brought into view.
  useEffect(() => {
    const row = list.current;
    const link = row?.querySelector<HTMLElement>("[aria-current]");
    if (row && link) row.scrollTo({ left: link.offsetLeft - (row.clientWidth - link.offsetWidth) / 2 });
  }, [current]);

  return (
    <nav ref={bar} aria-label="On this page" data-replaces-header={isActive || undefined} className="sticky top-0 z-20 bg-blush print:hidden">
      <ul ref={list} className="scrollbar-none relative mx-auto flex max-w-[1368px] gap-7 overflow-x-auto px-5 sm:px-6 lg:gap-[62px]">
        {sections.map(({ id, label }) => (
          <li key={id} className="shrink-0">
            <a
              href={`#${id}`}
              aria-current={id === current ? "location" : undefined}
              className={cn("flex h-14 items-center border-y-2 border-transparent whitespace-nowrap -outline-offset-2 hover:text-brand lg:h-[71px] lg:text-lg", id === current ? "border-b-brand text-brand" : "text-ink")}
            >
              {label}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}
