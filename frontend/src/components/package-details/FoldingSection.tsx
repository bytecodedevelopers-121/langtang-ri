"use client";

import { CircleMinus, CirclePlus } from "lucide-react";
import { useRef, type ReactNode } from "react";

interface FoldingSectionProps {
  id: string;
  title: string;
  /** Shown above the parts. */
  intro?: ReactNode;
  parts: { title: string; note?: string; content: ReactNode }[];
}

/** A section in numbered parts that fold, so that the page stays short. The first starts open. On paper they are all open. */
export function FoldingSection({ id, title, intro, parts }: FoldingSectionProps) {
  const list = useRef<HTMLOListElement>(null);
  const setAll = (open: boolean) => {
    // Only the parts themselves, not anything that folds inside them.
    for (const part of list.current?.querySelectorAll<HTMLDetailsElement>(":scope > li > details") ?? []) part.open = open;
  };

  return (
    <section id={id} className="lg:scroll-mt-3">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h2 className="font-display text-[32px] leading-tight text-ink">{title}</h2>
        {parts.length > 1 && (
          <div className="flex gap-2 text-sm print:hidden">
            <button type="button" onClick={() => setAll(true)} className="h-[42px] rounded-full border border-[#e4d9d5] px-3 text-ink hover:border-brand">Expand All</button>
            <button type="button" onClick={() => setAll(false)} className="h-[42px] rounded-full border border-[#e4d9d5] px-3 text-muted hover:border-brand">Collapse All</button>
          </div>
        )}
      </div>
      {intro}
      <ol ref={list} className="mt-6 divide-y divide-line border-y border-line">
        {parts.map(({ title: name, note, content }, index) => (
          <li key={index}>
            <details open={index === 0} className="group print:[&::details-content]:[content-visibility:visible]">
              <summary className="flex cursor-pointer list-none items-baseline gap-4 py-5 hover:text-brand [&::-webkit-details-marker]:hidden">
                <span className="w-7 shrink-0 text-sm text-brand">{String(index + 1).padStart(2, "0")}</span>
                <h3 className="min-w-0 grow font-display text-xl font-light text-ink group-hover:text-brand">{name}</h3>
                {note && <span className="shrink-0 text-sm text-muted">{note}</span>}
                <CirclePlus aria-hidden="true" className="size-6 shrink-0 self-center text-brand group-open:hidden print:hidden" />
                <CircleMinus aria-hidden="true" className="hidden size-6 shrink-0 self-center text-brand group-open:block print:hidden" />
              </summary>
              <div className="pb-7 sm:pl-11">{content}</div>
            </details>
          </li>
        ))}
      </ol>
    </section>
  );
}
