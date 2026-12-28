"use client";

import { useCallback, useEffect, useRef, useState } from "react";

/**
 * Drives a horizontally scrolling, snap-aligned list. The browser does the
 * scrolling; this reports which item is first and moves by whole items.
 */
export function useScrollCarousel<T extends HTMLElement>() {
  const ref = useRef<T>(null);
  const [state, setState] = useState({ index: 0, stops: 1, visible: 1 });

  const step = () => {
    const [first, second] = ref.current?.children ?? [];
    if (!(first instanceof HTMLElement)) return 0;
    return second instanceof HTMLElement ? second.offsetLeft - first.offsetLeft : first.offsetWidth;
  };

  useEffect(() => {
    const list = ref.current;
    if (!list) return;

    const measure = () => {
      const size = step();
      if (!size) return;
      const stops = Math.round((list.scrollWidth - list.clientWidth) / size) + 1;
      const next = {
        index: Math.min(Math.round(list.scrollLeft / size), stops - 1),
        stops,
        visible: Math.max(1, Math.round(list.clientWidth / size)),
      };
      setState((prev) =>
        prev.index === next.index && prev.stops === next.stops && prev.visible === next.visible ? prev : next,
      );
    };

    measure();
    list.addEventListener("scroll", measure, { passive: true });
    const observer = new ResizeObserver(measure);
    observer.observe(list);
    return () => {
      list.removeEventListener("scroll", measure);
      observer.disconnect();
    };
  }, []);

  const goTo = useCallback((index: number) => {
    ref.current?.scrollTo({ left: index * step(), behavior: "smooth" });
  }, []);

  return { ref, ...state, goTo };
}
