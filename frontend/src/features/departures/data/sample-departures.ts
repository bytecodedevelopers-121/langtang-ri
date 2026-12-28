import type { Departure } from "../types/departure.types";

const treks = [
  { tripSlug: "annapurna-base-camp", tripName: "Annapurna Base Camp Trek", days: 14, price: 1100 },
  { tripSlug: "langtang-valley", tripName: "Langtang Valley Trek", days: 7, price: 690 },
  { tripSlug: "everest-base-camp", tripName: "Everest Base Camp Trek", days: 14, price: 1390 },
];
const spots = [0, 20, 12, 20, 8, 16];

const toDate = (time: number) => new Date(time).toISOString().slice(0, 10);

/** Six departures in each of the four months after `today`. */
export function buildSampleDepartures(today: Date): Departure[] {
  return [1, 2, 3, 4].flatMap((monthsAhead) =>
    spots.map((spotsLeft, index) => {
      const trek = treks[index % treks.length]!;
      const start = Date.UTC(today.getUTCFullYear(), today.getUTCMonth() + monthsAhead, 3 + index * 4);
      return {
        ...trek,
        id: `${monthsAhead}-${index}`,
        startDate: toDate(start),
        endDate: toDate(start + (trek.days - 1) * 86_400_000),
        spotsLeft,
      };
    }),
  );
}
