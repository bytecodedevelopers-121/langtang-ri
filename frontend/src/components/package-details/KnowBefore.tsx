"use client";

import { CircleMinus, CirclePlus } from "lucide-react";
import { useRef } from "react";
import type { KnowBeforeTopic } from "@/features/packages/types/package-details.types";

/** Longer topics that fold, so that the page stays short. On paper they are all open. */
export function KnowBefore({ topics }: { topics: KnowBeforeTopic[] }) {
  const list = useRef<HTMLOListElement>(null);
  const setAll = (open: boolean) => {
    for (const topic of list.current?.querySelectorAll("details") ?? []) topic.open = open;
  };

  return (
    <section id="know-before" className="lg:scroll-mt-3">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h2 className="font-display text-[32px] leading-tight text-ink">Know Before You Go</h2>
        <div className="flex gap-2 text-sm print:hidden">
          <button type="button" onClick={() => setAll(true)} className="h-[42px] rounded-full border border-[#e4d9d5] px-3 text-ink hover:border-brand">Expand All</button>
          <button type="button" onClick={() => setAll(false)} className="h-[42px] rounded-full border border-[#e4d9d5] px-3 text-muted hover:border-brand">Collapse All</button>
        </div>
      </div>
      <ol ref={list} className="mt-6 divide-y divide-line border-y border-line">
        {topics.map(({ title, text }, index) => (
          <li key={index}>
            <details open={index === 0} className="group print:[&::details-content]:[content-visibility:visible]">
              <summary className="flex cursor-pointer list-none items-baseline gap-4 py-5 hover:text-brand [&::-webkit-details-marker]:hidden">
                <span className="w-7 shrink-0 text-sm text-brand">{String(index + 1).padStart(2, "0")}</span>
                <span className="min-w-0 grow font-display text-xl font-light text-ink group-hover:text-brand">{title}</span>
                <CirclePlus aria-hidden="true" className="size-6 shrink-0 self-center text-brand group-open:hidden print:hidden" />
                <CircleMinus aria-hidden="true" className="hidden size-6 shrink-0 self-center text-brand group-open:block print:hidden" />
              </summary>
              {/* Cleaned in lib/content/article-html.ts. The spacing is tighter than in a blog post. */}
              <div className="article pb-7 sm:pl-11 [&_h3]:mt-7 [&_li+li]:mt-1.5 [&>*+*]:mt-4 [&>h3+*]:mt-2 max-sm:[&_td]:min-w-24 max-sm:[&_td]:px-2 max-sm:[&_td]:text-sm max-sm:[&_th]:min-w-24 max-sm:[&_th]:px-2 max-sm:[&_th]:text-sm" dangerouslySetInnerHTML={{ __html: text }} />
            </details>
          </li>
        ))}
      </ol>
    </section>
  );
}
