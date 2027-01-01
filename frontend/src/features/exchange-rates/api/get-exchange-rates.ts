import "server-only";
import type { ExchangeRate } from "../types/exchange-rate.types";

const CURRENCIES: [code: string, name: string][] = [
  ["USD", "US Dollar"],
  ["EUR", "Euro"],
  ["GBP", "British Pound"],
  ["AUD", "Australian Dollar"],
  ["CAD", "Canadian Dollar"],
  ["INR", "Indian Rupee"],
];

interface NrbResult {
  data: { payload: { date: string; rates: { currency: { iso3: string; unit: number }; buy: string }[] }[] };
}

const nepalDay = new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Kathmandu" });
const daysAgo = (days: number) => nepalDay.format(Date.now() - days * 86_400_000);

/** What Nepal's central bank pays for each currency, refreshed every hour. Empty if the service is down. */
export async function getExchangeRates(): Promise<ExchangeRate[]> {
  // The past week, in case today's rates aren't out yet.
  const params = new URLSearchParams({ page: "1", per_page: "10", from: daysAgo(7), to: daysAgo(0) });
  try {
    const response = await fetch(`https://www.nrb.org.np/api/forex/v1/rates?${params}`, {
      signal: AbortSignal.timeout(6_000),
      next: { revalidate: 3600, tags: ["exchange-rates"] },
    });
    if (!response.ok) throw new Error(`status ${response.status}`);

    const { data } = (await response.json()) as NrbResult;
    const [latest] = data.payload.filter(({ rates }) => rates.length > 0).sort((a, b) => b.date.localeCompare(a.date));
    return CURRENCIES.flatMap(([code, name]) => {
      const found = latest?.rates.find(({ currency }) => currency.iso3 === code);
      // Some are quoted for 100 units, such as the Indian rupee.
      const rate = found ? Number(found.buy) / found.currency.unit : 0;
      return Number.isFinite(rate) && rate > 0 ? [{ code, name, rate }] : [];
    });
  } catch (error) {
    console.error(`[exchange-rates] ${error instanceof Error ? error.message : String(error)}`);
    return [];
  }
}
