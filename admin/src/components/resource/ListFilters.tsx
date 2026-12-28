import { SearchInput } from "@/components/table/SearchInput";
import { Button } from "@/components/ui/Button";
import { Select, type SelectOption } from "@/components/ui/Select";
import type { ListState } from "@/hooks/useListState";

export interface ListFilter {
  /** Its name in the address and in the API. */
  name: string;
  /** Read out by screen readers, such as "Destination". */
  label: string;
  /** The choice that filters nothing, such as "All destinations". */
  all: string;
  options: SelectOption[];
}

interface ListFiltersProps {
  list: ListState;
  filters?: ListFilter[];
  searchPlaceholder: string;
}

export function ListFilters({ list, filters = [], searchPlaceholder }: ListFiltersProps) {
  const isFiltered = Boolean(list.get("search")) || filters.some(({ name }) => list.get(name));
  return (
    <div className="mb-4 flex flex-wrap items-center gap-3">
      <SearchInput value={list.get("search")} onChange={(search) => list.set({ search: search.trim() })} placeholder={searchPlaceholder} className="w-full sm:w-80" />
      {filters.map(({ name, label, all, options }) => (
        <div key={name} className="min-w-40 flex-1 sm:flex-none">
          <Select aria-label={label} placeholder={all} options={options} value={list.get(name)} onChange={(event) => list.set({ [name]: event.target.value })} />
        </div>
      ))}
      {isFiltered && (
        <Button variant="ghost" size="sm" onClick={() => list.set(Object.fromEntries(["search", ...filters.map(({ name }) => name)].map((name) => [name, ""])))}>
          Clear
        </Button>
      )}
    </div>
  );
}
