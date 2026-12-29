"use client";

import { CircleCheck } from "lucide-react";
import { useId, useRef, useState, type KeyboardEvent } from "react";
import { RichText, RichTextItem } from "@/components/ui/RichText";
import type { InformationTopic } from "@/features/packages/types/package-details.types";
import { cn } from "@/lib/utils";

export function UsefulInformation({ topics }: { topics: InformationTopic[] }) {
  const id = useId();
  const [active, setActive] = useState(0);
  const tabs = useRef<HTMLDivElement>(null);

  const onKeyDown = (event: KeyboardEvent) => {
    const last = topics.length - 1;
    const next = { ArrowRight: active === last ? 0 : active + 1, ArrowLeft: active === 0 ? last : active - 1, Home: 0, End: last }[event.key];
    if (next === undefined) return;
    event.preventDefault();
    setActive(next);
    (tabs.current?.children[next] as HTMLElement | undefined)?.focus();
  };

  return (
    <section id="useful-info" className="lg:scroll-mt-3">
      <h2 className="font-display text-[32px] leading-tight text-ink">Useful Information</h2>
      <div className="mt-6 rounded-xl border border-brand-dark bg-surface p-4 sm:p-6">
        <div ref={tabs} role="tablist" aria-label="Useful information" onKeyDown={onKeyDown} className="flex flex-wrap gap-2 border-b border-line pb-2 text-sm sm:gap-4 print:hidden">
          {topics.map(({ title }, index) => (
            <button
              key={title}
              type="button"
              role="tab"
              id={`${id}-tab-${index}`}
              aria-controls={`${id}-panel-${index}`}
              aria-selected={index === active}
              tabIndex={index === active ? 0 : -1}
              onClick={() => setActive(index)}
              className={cn("h-[51px] rounded-full border px-5 sm:px-7", index === active ? "border-brand bg-brand text-white" : "border-line text-muted hover:border-brand hover:text-brand")}
            >
              {title}
            </button>
          ))}
        </div>
        {topics.map(({ title, text, points }, index) => (
          <div key={title} role="tabpanel" id={`${id}-panel-${index}`} aria-labelledby={`${id}-tab-${index}`} className={cn("pt-4 print:block", index !== active && "hidden")}>
            <h3 className="hidden font-bold print:block">{title}</h3>
            <RichText html={text} className="leading-[26px] tracking-[0.025em]" />
            <ul className="mt-4 space-y-2 text-sm leading-6">
              {points.map((point) => <li key={point} className="flex gap-2.5"><CircleCheck aria-hidden="true" className="mt-1 size-4 shrink-0 text-brand" /><RichTextItem html={point} /></li>)}
            </ul>
          </div>
        ))}
      </div>
    </section>
  );
}
