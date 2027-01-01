import type { BadgeVariant } from "@/components/ui/Badge";

export type DepartureStatus = "open" | "almostFull" | "full" | "completed";

export const DEPARTURE_STATUS: Record<DepartureStatus, { label: string; variant: BadgeVariant; bar: string }> = {
  open: { label: "Open", variant: "green", bar: "bg-green-500" },
  almostFull: { label: "Almost full", variant: "yellow", bar: "bg-amber-500" },
  full: { label: "Full", variant: "red", bar: "bg-red-500" },
  completed: { label: "Completed", variant: "gray", bar: "bg-gray-400" },
};

/** Days are YYYY-MM-DD. A date that has passed takes no more bookings, however many places it had. */
export function departureStatus({ startDate, spotsLeft }: { startDate: string; spotsLeft: number }, booked: number, today: string): DepartureStatus {
  if (startDate < today) return "completed";
  if (spotsLeft === 0) return "full";
  return spotsLeft <= Math.max(2, (spotsLeft + booked) * 0.2) ? "almostFull" : "open";
}

const DAY_MS = 86_400_000;
export const addDays = (day: string, count: number): string => new Date(Date.parse(day) + count * DAY_MS).toISOString().slice(0, 10);
