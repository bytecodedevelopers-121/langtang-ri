"use client";

import { CircleMinus, CirclePlus } from "lucide-react";
import { useId, useRef, useState, type KeyboardEvent } from "react";
import { RichText } from "@/components/ui/RichText";
import type { FaqGroup } from "@/features/packages/types/package-details.types";
import { cn } from "@/lib/utils";

/** Every answer is in the page, also those in closed groups, so that search engines and printouts have them. */
export function PackageFaqs({ groups }: { groups: FaqGroup[] }) {
  const id = useId();
  const [active, setActive] = useState(0);
  const tabs = useRef<HTMLDivElement>(null);
  const hasTabs = groups.length > 1;

  const onKeyDown = (event: KeyboardEvent) => {
    const last = groups.length - 1;
    const next = { ArrowRight: active === last ? 0 : active + 1, ArrowLeft: active === 0 ? last : active - 1, Home: 0, End: last }[event.key];
    if (next === undefined) return;
    event.preventDefault();
    setActive(next);
    (tabs.current?.children[next] as HTMLElement | undefined)?.focus();
  };

  return (
    <section id="faqs" className="lg:scroll-mt-3">
      <h2 className="font-display text-[32px] leading-tight text-ink">Frequently Asked Questions</h2>
      {hasTabs && (
        <div ref={tabs} role="tablist" aria-label="Frequently asked questions" onKeyDown={onKeyDown} className="mt-6 flex flex-wrap gap-2 text-sm print:hidden">
          {groups.map(({ title }, index) => (
            <button
              key={index}
              type="button"
              role="tab"
              id={`${id}-tab-${index}`}
              aria-controls={`${id}-panel-${index}`}
              aria-selected={index === active}
              tabIndex={index === active ? 0 : -1}
              onClick={() => setActive(index)}
              className={cn("h-[42px] rounded-full border px-5", index === active ? "border-brand bg-brand text-white" : "border-line text-muted hover:border-brand hover:text-brand")}
            >
              {title}
            </button>
          ))}
        </div>
      )}
      {groups.map(({ title, items }, group) => (
        <div
          key={group}
          {...(hasTabs && { role: "tabpanel", id: `${id}-panel-${group}`, "aria-labelledby": `${id}-tab-${group}` })}
          className={cn("mt-4 print:block", group !== active && "hidden")}
        >
          <h3 className="hidden font-bold print:block">{title}</h3>
          <div className="divide-y divide-line">
            {items.map(({ question, answer }, index) => (
              // A shared name lets the browser keep only one answer open. On paper they are all open.
              <details key={index} name={`${id}-${group}`} open={index === 0} className="group py-5 print:[&::details-content]:[content-visibility:visible]">
                <summary className="flex cursor-pointer list-none items-start justify-between gap-6 font-display text-xl font-light text-ink hover:text-brand [&::-webkit-details-marker]:hidden">
                  {question}
                  <CirclePlus aria-hidden="true" className="size-6 shrink-0 text-brand group-open:hidden print:hidden" />
                  <CircleMinus aria-hidden="true" className="hidden size-6 shrink-0 text-brand group-open:block print:hidden" />
                </summary>
                <RichText html={answer} className="mt-2 max-w-[672px] leading-[26px] tracking-[0.025em]" />
              </details>
            ))}
          </div>
        </div>
      ))}
    </section>
  );
}
