import type { MapRegion } from "../data/map-regions";
import type { MapTrek } from "../types/map-trek.types";
import { MAP_SIZE } from "./map-projection";

export interface Zoom {
  scale: number;
  x: number;
  y: number;
}

/** How far a region moves out of the way when another one opens: straight away from it. */
export function driftFrom(open: MapRegion, other: MapRegion): { x: number; y: number } {
  const [x, y] = [other.label[0] - open.label[0], other.label[1] - open.label[1]];
  const distance = Math.hypot(x, y) || 1;
  return { x: (x / distance) * 45, y: (y / distance) * 45 };
}

/** The space an opened region fills, leaving room for cards on both sides. */
const FRAME = { x: 310, y: 60, width: 425, height: 490 };

export function zoomTo({ bounds: [x, y, width, height] }: MapRegion): Zoom {
  const scale = Math.min(FRAME.width / width, FRAME.height / height);
  return {
    scale,
    x: FRAME.x + FRAME.width / 2 - scale * (x + width / 2 - MAP_SIZE.x),
    y: FRAME.y + FRAME.height / 2 - scale * (y + height / 2 - MAP_SIZE.y),
  };
}

export const CARD = { width: 250, height: 70, gap: 16 };
/** Cards stay above this line: the headline is below it on the left. */
const CARDS_AREA = { top: 80, bottom: 430 };
export const MAX_CARDS = 8;

export interface PlacedTrek {
  trek: MapTrek;
  pin: { x: number; y: number };
  card: { x: number; y: number };
  side: "left" | "right";
}

/** Puts western treks in a column left of the region and eastern ones right, each from north to south so that lines don't cross. */
export function placeTreks(treks: MapTrek[], zoom: Zoom): PlacedTrek[] {
  const pins = treks
    .slice(0, MAX_CARDS)
    .map((trek) => ({ trek, pin: { x: zoom.x + zoom.scale * (trek.x - MAP_SIZE.x), y: zoom.y + zoom.scale * (trek.y - MAP_SIZE.y) } }))
    .sort((a, b) => a.pin.x - b.pin.x);
  const half = Math.floor(pins.length / 2);

  return (["left", "right"] as const).flatMap((side) => {
    const column = (side === "left" ? pins.slice(0, half) : pins.slice(half)).sort((a, b) => a.pin.y - b.pin.y);
    const step = CARD.height + CARD.gap;
    let next = CARDS_AREA.top;
    return column.map(({ trek, pin }, index) => {
      const lowest = CARDS_AREA.bottom - CARD.height - step * (column.length - 1 - index);
      const y = Math.min(Math.max(next, pin.y - CARD.height / 2), lowest);
      next = y + step;
      return { trek, pin, side, card: { x: side === "left" ? 0 : MAP_SIZE.width - CARD.width, y } };
    });
  });
}
