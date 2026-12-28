import { ChevronDown, Search } from "lucide-react";
import { useEffect, useRef } from "react";
import type { BlogFilters } from "@/features/blogs/lib/browse-posts";
import { cn } from "@/lib/utils";

interface BlogFilterBarProps {
  filters: BlogFilters;
  categories: { key: string; name: string; count: number }[];
  total: number;
  shown: number;
  disabled: boolean;
  onChange: (changes: Partial<BlogFilters>) => void;
}

const SEARCH_DELAY_MS = 250;
const field = "h-[46px] rounded-full border border-line bg-surface text-sm transition-colors hover:border-brand";

export function BlogFilterBar({ filters, categories, total, shown, disabled, onChange }: BlogFilterBarProps) {
  const input = useRef<HTMLInputElement>(null);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

  // The address can change without typing, such as with the menu or the Back button. Never overwrite someone mid-word.
  useEffect(() => {
    if (input.current && document.activeElement !== input.current) input.current.value = filters.search;
  }, [filters.search]);
  useEffect(() => () => clearTimeout(timer.current), []);

  const search = (value: string, delay: number) => {
    clearTimeout(timer.current);
    timer.current = setTimeout(() => onChange({ search: value.trim() }), delay);
  };

  const chips = [{ key: "", name: "All Stories", count: total }, ...categories];

  return (
    <div className="rounded-2xl border border-brand-dark bg-[#faf7f6] p-3">
      <div role="group" aria-label="Categories" className="flex flex-wrap gap-2 sm:gap-x-4">
        {chips.map(({ key, name, count }) => {
          const isChosen = filters.category === key;
          return (
            <button
              key={key}
              type="button"
              aria-pressed={isChosen}
              disabled={disabled}
              onClick={() => onChange({ category: key })}
              className={cn(
                "min-h-[43px] rounded-full border px-4 py-2 text-left text-sm transition-colors",
                isChosen ? "border-brand bg-brand text-white" : "border-line bg-surface text-muted hover:border-brand",
              )}
            >
              {name} <span className={cn("ml-1", !isChosen && "text-brand")}>{count}</span>
            </button>
          );
        })}
      </div>
      <div className="mt-4 flex flex-wrap items-center gap-x-9 gap-y-3 border-b border-[#f3d5d5] pb-[18px]">
        <form role="search" onSubmit={(event) => { event.preventDefault(); search(input.current?.value ?? "", 0); }} className="relative w-full sm:w-auto">
          <Search aria-hidden="true" strokeWidth={1.75} className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-ink" />
          <input
            ref={input}
            type="search"
            aria-label="Search articles"
            placeholder="Search articles..."
            defaultValue={filters.search}
            disabled={disabled}
            maxLength={100}
            onChange={(event) => search(event.target.value, SEARCH_DELAY_MS)}
            className={cn(field, "w-full pr-3 pl-9 placeholder:text-muted sm:w-[224px]")}
          />
        </form>
        <div className="flex items-center gap-1.5">
          <label htmlFor="blog-sort" className="text-xs">Sort</label>
          <div className="relative">
            <select
              id="blog-sort"
              value={filters.sort}
              disabled={disabled}
              onChange={(event) => onChange({ sort: event.target.value === "oldest" ? "oldest" : "newest" })}
              className={cn(field, "w-[187px] cursor-pointer appearance-none pr-9 pl-3 text-ink")}
            >
              <option value="newest">Newest First</option>
              <option value="oldest">Oldest First</option>
            </select>
            <ChevronDown aria-hidden="true" strokeWidth={1.5} className="pointer-events-none absolute top-1/2 right-4 size-4 -translate-y-1/2" />
          </div>
        </div>
      </div>
      <p role="status" className="px-1 pt-3 pb-1 text-sm text-brand">Showing {shown} {shown === 1 ? "Article" : "Articles"}</p>
    </div>
  );
}
