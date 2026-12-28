import { Banknote, ChevronDown, Clock, MapPin, MountainSnow, SlidersHorizontal, X, type LucideIcon } from "lucide-react";
import { durationRanges, priceRanges, type FilterKey, type FilterOption, type PackageFilters } from "@/features/packages/lib/filter-packages";
import { cn } from "@/lib/utils";

interface PackageFilterBarProps {
  filters: PackageFilters;
  /** Left out on a destination's own page, where it is already chosen. */
  destinations?: FilterOption[];
  activities: FilterOption[];
  count: number;
  disabled: boolean;
  onChange: (key: FilterKey, value: string) => void;
  onClear: () => void;
}

export function PackageFilterBar({ filters, destinations, activities, count, disabled, onChange, onClear }: PackageFilterBarProps) {
  const fields: { key: FilterKey; label: string; icon: LucideIcon; options: FilterOption[] }[] = [
    ...(destinations ? [{ key: "destination" as const, label: "Destination", icon: MapPin, options: destinations }] : []),
    { key: "price", label: "Price", icon: Banknote, options: priceRanges },
    { key: "duration", label: "Duration", icon: Clock, options: durationRanges },
    { key: "activity", label: "Activities", icon: MountainSnow, options: activities },
  ];
  const isFiltered = fields.some(({ key }) => filters[key]);

  return (
    <div className="flex flex-col gap-4 rounded-2xl border border-line bg-blush p-3 text-sm text-body lg:flex-row lg:items-center lg:gap-2">
      <p className="flex h-6 items-center gap-2 px-1 lg:border-r lg:border-[#e4d9d5] lg:px-2">
        <SlidersHorizontal aria-hidden="true" strokeWidth={1.5} className="size-[18px] text-brand" />
        Filter By
      </p>
      <div role="group" aria-label="Filter packages" className="grid grid-cols-2 gap-2 sm:flex sm:flex-wrap">
        {fields.map(({ key, label, icon: Icon, options }) => (
          <div key={key} className="relative">
            <Icon aria-hidden="true" strokeWidth={1.5} className="pointer-events-none absolute top-1/2 left-3 size-4 sm:left-4 -translate-y-1/2 text-ink" />
            <select
              aria-label={label}
              value={filters[key]}
              disabled={disabled}
              onChange={(event) => onChange(key, event.target.value)}
              className={cn(
                "field-sizing-content h-[43px] w-full cursor-pointer appearance-none truncate rounded-full border bg-surface pr-6 pl-8 sm:px-10 transition-colors hover:border-brand sm:w-auto",
                filters[key] ? "border-brand text-brand" : "border-line",
              )}
            >
              <option value="">{label}</option>
              {options.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}
            </select>
            <ChevronDown aria-hidden="true" strokeWidth={1.5} className="pointer-events-none absolute top-1/2 right-2 size-4 sm:right-4 -translate-y-1/2 text-ink" />
          </div>
        ))}
      </div>
      <div className="flex min-h-6 items-center justify-between gap-8 px-1 lg:ml-auto lg:px-3">
        <p role="status" className="font-semibold whitespace-nowrap text-brand-dark">{count} {count === 1 ? "Package" : "Packages"}</p>
        <button
          type="button"
          onClick={onClear}
          disabled={!isFiltered}
          className="flex items-center gap-1.5 whitespace-nowrap text-brand hover:underline disabled:pointer-events-none disabled:opacity-50"
        >
          <X aria-hidden="true" strokeWidth={1.5} className="size-4" />
          Clear all
        </button>
      </div>
    </div>
  );
}
