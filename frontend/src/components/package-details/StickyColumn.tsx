"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";

/** Below the links to the page's sections or, without them, the site's header. */
const TOP = 87;
const GAP = 8;

/**
 * Keeps the card in full view beside the page, right to the end of the sections. It fills most of the screen, so nothing else fits
 * in this column. If the card is taller than the screen, its top is cut off rather than its buttons.
 */
export function StickyColumn({ children }: { children: ReactNode }) {
  const card = useRef<HTMLDivElement>(null);
  const [top, setTop] = useState(TOP);
  useEffect(() => {
    const element = card.current;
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
  return (
    <div className="h-full">
      <div ref={card} style={{ top }} className="lg:sticky">{children}</div>
    </div>
  );
}
