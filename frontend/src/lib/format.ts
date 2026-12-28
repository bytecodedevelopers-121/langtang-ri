const dateFormat = new Intl.DateTimeFormat("en-US", {
  month: "short",
  day: "2-digit",
  year: "numeric",
  timeZone: "UTC",
});
const monthFormat = new Intl.DateTimeFormat("en-US", { month: "long", year: "numeric", timeZone: "UTC" });

/** "Jul 10, 2026" */
export const formatDate = (iso: string): string => dateFormat.format(new Date(iso));

/** "July 2026" */
export const formatMonth = (iso: string): string => monthFormat.format(new Date(iso));

/** "US$1,225", with cents only when there are some. */
export const formatUsd = (amount: number): string =>
  `US$${amount.toLocaleString("en-US", { minimumFractionDigits: Number.isInteger(amount) ? 0 : 2, maximumFractionDigits: 2 })}`;

const dayFormat = new Intl.DateTimeFormat("en-US", { month: "short", day: "2-digit", timeZone: "UTC" });
const weekdayFormat = new Intl.DateTimeFormat("en-US", { weekday: "short", timeZone: "UTC" });

/** "Thu" */
export const formatWeekday = (iso: string): string => weekdayFormat.format(new Date(iso));

/** "Nov 19 – Nov 29, 2026", or with both years when they differ. */
export function formatDateRange(start: string, end: string): string {
  const from = start.slice(0, 4) === end.slice(0, 4) ? dayFormat.format(new Date(start)) : formatDate(start);
  return `${from} – ${formatDate(end)}`;
}
