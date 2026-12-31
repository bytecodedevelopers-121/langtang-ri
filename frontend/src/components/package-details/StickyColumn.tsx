"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";

/** Below the links to the page's sections or, without them, the site's header. */
const TOP = 87;
const GAP = 8;
/** Between the two cards. */
const SPACE = 24;

interface StickyColumnProps {
  children: ReactNode;
  /** Shown under the card as far as the screen reaches. */
  below?: ReactNode;
}

/**
 * Keeps the card in full view beside the page, right to the end of the sections. There, what is below it slides up behind it,
 * so that the card never has to make room. If the card is taller than the screen, its top is cut off rather than its buttons.
 */
export function StickyColumn({ children, below }: StickyColumnProps) {
  const card = useRef<HTMLDivElement>(null);
  const [{ top, height }, setPlace] = useState({ top: TOP, height: 0 });
  useEffect(() => {
    const element = card.current;
    if (!element) return;
    const update = () => setPlace({ top: Math.min(TOP, window.innerHeight - element.offsetHeight - GAP), height: element.offsetHeight });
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
      <div ref={card} style={{ top }} className="z-10 lg:sticky">{children}</div>
      {below && <div style={{ top: top + height + SPACE, marginTop: SPACE }} className="lg:sticky">{below}</div>}
    </div>
  );
}
