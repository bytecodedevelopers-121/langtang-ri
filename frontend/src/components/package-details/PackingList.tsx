import { CircleCheck } from "lucide-react";
import { RichText, RichTextItem } from "@/components/ui/RichText";
import type { PackingList as PackingListContent } from "@/features/packages/types/package-details.types";

export function PackingList({ intro, categories }: PackingListContent) {
  return (
    <section id="packing" className="lg:scroll-mt-3">
      <h2 className="font-display text-[32px] leading-tight text-ink">Packing List</h2>
      <RichText html={intro} className="mt-6 leading-[26px] tracking-[0.025em]" />
      {/* Columns rather than a grid, so that a short list leaves no gap under it. */}
      <div className="mt-8 gap-6 sm:columns-2">
        {categories.map(({ title, items }, index) => (
          <section key={index} className="mb-6 break-inside-avoid rounded-xl border border-line bg-surface p-6">
            <h3 className="font-display text-xl font-light text-ink">{title}</h3>
            <ul className="mt-3 space-y-2 text-sm leading-6">
              {items.map((item, place) => (
                <li key={place} className="flex gap-2.5"><CircleCheck aria-hidden="true" className="mt-1 size-4 shrink-0 text-brand" /><RichTextItem html={item} /></li>
              ))}
            </ul>
          </section>
        ))}
      </div>
    </section>
  );
}
