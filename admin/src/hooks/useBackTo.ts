import { useLocation } from "react-router-dom";

/** Where a record's page goes back to: the list as it was left, with its page and filters, or the plain list. */
export function useBackTo(listPath: string): string {
  const from = (useLocation().state as { from?: unknown } | null)?.from;
  return typeof from === "string" && from.startsWith(listPath.split("?")[0]!) ? from : listPath;
}
