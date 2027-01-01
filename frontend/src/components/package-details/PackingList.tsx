import { Check } from "lucide-react";
import { RichText, RichTextItem } from "@/components/ui/RichText";
import type { PackingList as PackingListContent } from "@/features/packages/types/package-details.types";

/** One checklist with everything in view: each category's name, with its items beside it or, on a phone, under it. */
export function PackingList({ intro, categories }: PackingListContent) {
  return (
    <section id="packing" className="lg:scroll-mt-3">
      <h2 className="font-display text-[32px] leading-tight text-ink">Packing List</h2>
      <RichText html={intro} className="mt-6 leading-[26px] tracking-[0.025em]" />
      <div className="mt-8 divide-y divide-[#e4d9d5] overflow-hidden rounded-xl border border-[#e4d9d5]">
        {categories.map(({ title, items }, index) => (
          <section key={index} className="sm:grid sm:grid-cols-[170px_minmax(0,1fr)] xl:grid-cols-[200px_minmax(0,1fr)]">
            <div className="flex items-baseline justify-between gap-3 bg-blush px-5 py-3 sm:block sm:py-5">
              <h3 className="min-w-0 font-display text-xl leading-snug font-light break-words text-ink">{title}</h3>
              <p className="shrink-0 text-sm text-muted sm:mt-1">{items.length} {items.length === 1 ? "item" : "items"}</p>
            </div>
            {/* Columns rather than a grid, so that a long item leaves no gap beside it. */}
            <ul className="gap-x-8 px-5 pt-4 pb-2 text-sm leading-6 sm:pt-5 sm:pb-3 xl:columns-2">
              {items.map((item, place) => (
                <li key={place} className="flex break-inside-avoid gap-2.5 pb-2"><Check aria-hidden="true" className="mt-1 size-4 shrink-0 text-brand" /><RichTextItem html={item} /></li>
              ))}
            </ul>
          </section>
        ))}
      </div>
    </section>
  );
}
