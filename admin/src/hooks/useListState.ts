import { useCallback, useMemo } from "react";
import { useSearchParams } from "react-router-dom";

/**
 * A list's page, search and filters, kept in the address: going back, refreshing or
 * sharing the link shows the same list. Changing a filter goes back to the first page.
 */
export function useListState() {
  const [params, setParams] = useSearchParams();

  const set = useCallback(
    (changes: Record<string, string>) => {
      // From the address bar rather than `params`: a delayed search must not undo a newer filter.
      const next = new URLSearchParams(window.location.search);
      next.delete("page");
      for (const [name, value] of Object.entries(changes)) {
        if (value) next.set(name, value);
        else next.delete(name);
      }
      setParams(next, { replace: !("page" in changes) });
    },
    [setParams],
  );

  return useMemo(
    () => ({
      page: Math.max(1, Math.floor(Number(params.get("page"))) || 1),
      get: (name: string) => params.get(name) ?? "",
      set,
      setPage: (page: number) => set({ page: page > 1 ? String(page) : "" }),
    }),
    [params, set],
  );
}

export type ListState = ReturnType<typeof useListState>;
