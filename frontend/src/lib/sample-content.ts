import "server-only";
import { isProduction } from "./env";

/**
 * Wraps placeholder prices, departures, reviews and traveller stories.
 * They show while the site is being built, and never on the live site, where
 * visitors would take them as real. Sections with no items hide themselves.
 */
export function sampleContent<T>(items: T[]): T[] {
  return isProduction ? [] : items;
}
