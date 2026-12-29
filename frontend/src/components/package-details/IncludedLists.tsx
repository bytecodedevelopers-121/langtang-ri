import { Check, Minus } from "lucide-react";
import { RichTextItem } from "@/components/ui/RichText";
import { cn } from "@/lib/utils";

export function IncludedLists({ included, excluded }: { included: string[]; excluded: string[] }) {
  const lists = [
    { title: "What’s Included", items: included, icon: Check, box: "border-[#2e7d32] bg-[#f0fff8]", iconColor: "text-[#2e7d32]" },
    { title: "Excludes", items: excluded, icon: Minus, box: "border-brand bg-[#fff8f8]", iconColor: "text-brand" },
  ];
  return (
    <div id="cost" className="grid items-start gap-6 lg:scroll-mt-3 md:grid-cols-2 md:gap-10">
      {lists.filter(({ items }) => items.length > 0).map(({ title, items, icon: Icon, box, iconColor }) => (
        <section key={title} className={cn("rounded-xl border p-6", box)}>
          <h2 className="font-serif text-2xl font-semibold text-ink">{title}</h2>
          <ul className="mt-4 space-y-2 text-sm leading-6">
            {items.map((item) => (
              <li key={item} className="flex gap-2.5"><Icon aria-hidden="true" strokeWidth={1.75} className={cn("mt-1 size-4 shrink-0", iconColor)} /><RichTextItem html={item} /></li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
}
