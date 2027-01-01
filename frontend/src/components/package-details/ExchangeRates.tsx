"use client";

import { useState } from "react";
import type { ExchangeRate } from "@/features/exchange-rates/types/exchange-rate.types";
import { formatUsd } from "@/lib/format";
import { cn } from "@/lib/utils";

const inCurrency = (amount: number, currency: string) => amount.toLocaleString("en-US", { style: "currency", currency, maximumFractionDigits: 0 });

/** What one unit of each currency is worth in Nepal, or what the trek costs in it. `from` is the lowest price per person in US dollars. */
export function ExchangeRates({ rates, from }: { rates: ExchangeRate[]; from: number }) {
  const [isCost, setIsCost] = useState(false);
  const dollar = rates.find(({ code }) => code === "USD")?.rate;
  const showsCost = isCost && dollar !== undefined;

  return (
    <section aria-labelledby="exchange-rates" className="print:hidden">
      <div className="rounded-xl border border-[#e4d9d5] bg-white p-5 sm:p-6">
        <div className="flex items-start gap-2 border-b border-[#e4d9d5] pb-3">
          <span className="mt-2 grid size-8 shrink-0 place-items-center bg-blush text-brand">
            <svg aria-hidden="true" viewBox="32 40 18 18" fill="currentColor" className="size-[18px]"><path d="M41 57.25C39.6 57.25 38.3125 56.9313 37.1375 56.2938C35.9625 55.6563 35 54.8062 34.25 53.7437V55.75H32.75V51.25H37.25V52.75H35.3937C35.9938 53.65 36.7844 54.375 37.7656 54.925C38.7469 55.475 39.825 55.75 41 55.75C41.9375 55.75 42.8156 55.5719 43.6344 55.2156C44.4531 54.8594 45.1656 54.3781 45.7719 53.7719C46.3781 53.1656 46.8594 52.4531 47.2156 51.6344C47.5719 50.8156 47.75 49.9375 47.75 49H49.25C49.25 50.1375 49.0344 51.2063 48.6031 52.2063C48.1719 53.2063 47.5813 54.0813 46.8313 54.8313C46.0813 55.5813 45.2063 56.1719 44.2063 56.6031C43.2063 57.0344 42.1375 57.25 41 57.25ZM40.325 54.25V53.275C39.7375 53.1375 39.2594 52.8844 38.8906 52.5156C38.5219 52.1469 38.25 51.6625 38.075 51.0625L39.3125 50.575C39.4625 51.0875 39.6969 51.4719 40.0156 51.7281C40.3344 51.9844 40.7 52.1125 41.1125 52.1125C41.525 52.1125 41.8781 52.0156 42.1719 51.8219C42.4656 51.6281 42.6125 51.325 42.6125 50.9125C42.6125 50.55 42.4594 50.2563 42.1531 50.0312C41.8469 49.8062 41.3 49.55 40.5125 49.2625C39.775 49 39.2344 48.6875 38.8906 48.325C38.5469 47.9625 38.375 47.4875 38.375 46.9C38.375 46.3875 38.5531 45.9219 38.9094 45.5031C39.2656 45.0844 39.75 44.8125 40.3625 44.6875V43.75H41.675V44.6875C42.125 44.725 42.5344 44.9062 42.9031 45.2312C43.2719 45.5562 43.525 45.9375 43.6625 46.375L42.4625 46.8625C42.3625 46.575 42.2 46.3344 41.975 46.1406C41.75 45.9469 41.4375 45.85 41.0375 45.85C40.6 45.85 40.2656 45.9437 40.0344 46.1312C39.8031 46.3187 39.6875 46.575 39.6875 46.9C39.6875 47.225 39.8312 47.4812 40.1187 47.6687C40.4062 47.8562 40.925 48.075 41.675 48.325C42.575 48.65 43.175 49.0312 43.475 49.4688C43.775 49.9062 43.925 50.3875 43.925 50.9125C43.925 51.275 43.8625 51.5938 43.7375 51.8687C43.6125 52.1437 43.4469 52.3781 43.2406 52.5719C43.0344 52.7656 42.7937 52.9219 42.5188 53.0406C42.2438 53.1594 41.95 53.25 41.6375 53.3125V54.25H40.325ZM32.75 49C32.75 47.8625 32.9656 46.7937 33.3969 45.7937C33.8281 44.7937 34.4188 43.9188 35.1688 43.1688C35.9188 42.4188 36.7937 41.8281 37.7937 41.3969C38.7937 40.9656 39.8625 40.75 41 40.75C42.4 40.75 43.6875 41.0687 44.8625 41.7062C46.0375 42.3438 47 43.1937 47.75 44.2562V42.25H49.25V46.75H44.75V45.25H46.6062C46.0062 44.35 45.2156 43.625 44.2344 43.075C43.2531 42.525 42.175 42.25 41 42.25C40.0625 42.25 39.1844 42.4281 38.3656 42.7844C37.5469 43.1406 36.8344 43.6219 36.2281 44.2281C35.6219 44.8344 35.1406 45.5469 34.7844 46.3656C34.4281 47.1844 34.25 48.0625 34.25 49H32.75Z" /></svg>
          </span>
          <div className="min-w-0 grow">
            <h2 id="exchange-rates" className="text-lg text-ink">Exchange Rates</h2>
            <p className="text-sm text-muted">{rates.length} Major Trekker Currencies</p>
          </div>
          <a href="https://www.nrb.org.np/forex/" target="_blank" rel="noopener noreferrer" aria-label="NRB: rates from Nepal Rastra Bank" title="Nepal Rastra Bank" className="rounded-full bg-blush px-2 py-0.5 text-xs text-brand hover:bg-blush-deep">NRB</a>
        </div>

        {dollar !== undefined && (
          <div role="group" aria-label="What to show" className="mt-4 grid grid-cols-2 gap-1 sm:max-w-[320px] rounded-full border border-[#e4d9d5] bg-[#faf7f6] p-1">
            {([["Rate (NPR)", false], ["Trek Cost", true]] as const).map(([label, value]) => (
              <button
                key={label}
                type="button"
                aria-pressed={isCost === value}
                onClick={() => setIsCost(value)}
                className={cn("h-8 rounded-full font-button text-[13px] font-semibold transition-colors", isCost === value ? "bg-brand text-white" : "text-body hover:bg-blush")}
              >
                {label}
              </button>
            ))}
          </div>
        )}

        <dl className="mt-3 grid gap-x-10 sm:grid-cols-2">
          {rates.map(({ code, name, rate }) => (
            <div key={code} className="flex items-center justify-between gap-3 border-b border-[#e4d9d5] py-2.5">
              <dt className="flex min-w-0 items-center gap-2.5 text-[13px] text-ink"><span className="grid h-6 w-9 shrink-0 place-items-center rounded bg-blush text-xs text-brand">{code}</span>{name}</dt>
              <dd className="text-sm font-bold whitespace-nowrap text-ink">{showsCost ? (code === "USD" ? formatUsd(from) : inCurrency((from * dollar) / rate, code)) : `NPR ${rate.toFixed(2)}`}</dd>
            </div>
          ))}
        </dl>
        <p className="mt-3 flex justify-between gap-3 text-xs text-muted">
          <span>{showsCost ? `Per person, from ${formatUsd(from)}` : "1 unit in Nepalese Rupee"}</span>
          <span className="text-brand">Indicative</span>
        </p>
      </div>
    </section>
  );
}
