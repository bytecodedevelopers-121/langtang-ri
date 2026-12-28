"use client";

import { useRef, useState, type KeyboardEvent, type TouchEvent } from "react";

const SWIPE_DISTANCE = 40;

/** Signed distance of `item` from `active` around a loop of `count`, e.g. -1, 0, 1 for three items. */
export function loopOffset(item: number, active: number, count: number): number {
  const half = Math.floor(count / 2);
  return ((item - active + half + count) % count) - half;
}

/** State for a looping carousel that keeps one item in the centre. */
export function useRotator(count: number, initial = 0) {
  const [active, setActive] = useState(Math.min(initial, Math.max(count - 1, 0)));
  const touchStart = useRef<number | null>(null);
  const move = (by: number) => setActive((current) => (current + by + count) % count);

  return {
    active,
    goTo: setActive,
    offsetOf: (item: number) => loopOffset(item, active, count),
    /** Swipe and arrow-key support, for the carousel's wrapper. */
    handlers: {
      onTouchStart: (event: TouchEvent) => {
        touchStart.current = event.touches[0]?.clientX ?? null;
      },
      onTouchEnd: (event: TouchEvent) => {
        const end = event.changedTouches[0]?.clientX;
        if (touchStart.current === null || end === undefined) return;
        const distance = end - touchStart.current;
        touchStart.current = null;
        if (Math.abs(distance) > SWIPE_DISTANCE) move(distance > 0 ? -1 : 1);
      },
      onKeyDown: (event: KeyboardEvent) => {
        if (event.key === "ArrowLeft") move(-1);
        if (event.key === "ArrowRight") move(1);
      },
    },
  };
}
