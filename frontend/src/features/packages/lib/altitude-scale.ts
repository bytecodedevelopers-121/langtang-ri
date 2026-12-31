const STEPS = [100, 200, 500, 1000, 2000];

/** Round numbers around the altitudes, with three to six lines between them. */
export function altitudeScale(altitudes: number[]): { low: number; high: number; ticks: number[] } {
  const [lowest, highest] = [Math.min(...altitudes), Math.max(...altitudes)];
  const step = STEPS.find((size) => (highest - lowest) / size <= 4) ?? 2000;
  const low = Math.floor(lowest / step) * step;
  // Never flat, also when every day is as high.
  const high = Math.max(Math.ceil(highest / step) * step, low + 2 * step);
  return { low, high, ticks: Array.from({ length: Math.round((high - low) / step) + 1 }, (_, index) => low + index * step) };
}
