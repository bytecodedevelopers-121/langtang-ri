"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";

/** Below the links to the page's sections or, without them, the site's header. */
const TOP = 87;
const GAP = 8;

/**
 * Keeps the first card of the side column in full view beside the page. What follows it shows as far as the screen reaches, and
 * the rest at the end of the page. If even the first card is taller than the screen, its top is cut off rather than its buttons.
 */
export function StickyColumn({ children }: { children: ReactNode }) {
  const column = useRef<HTMLDivElement>(null);
  const [top, setTop] = useState(TOP);
  useEffect(() => {
    const element = column.current?.firstElementChild as HTMLElement | null | undefined;
    if (!element) return;
    const update = () => setTop(Math.min(TOP, window.innerHeight - element.offsetHeight - GAP));
    const observer = new ResizeObserver(update);
    observer.observe(element);
    window.addEventListener("resize", update);
    return () => {
      observer.disconnect();
      window.removeEventListener("resize", update);
    };
  }, []);
  return <div ref={column} style={{ top }} className="space-y-6 lg:sticky">{children}</div>;
}
