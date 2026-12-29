import { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";
import { usePermission } from "@/hooks/usePermission";
import { useSafeMutation } from "@/hooks/useSafeMutation";
import { getErrorMessage } from "@/lib/apiError";
import { formatDateTime } from "@/lib/formatDate";
import { queryKeys } from "@/lib/queryKeys";
import { cacheRefreshService } from "@/services/sitePage.service";
import { toast } from "@/store/toast.store";
import type { CacheRefreshStatus } from "@/types/sitePage";
import { cn } from "@/utils";

const STATES: Record<CacheRefreshStatus["state"], { label: string; dot: string; text: string; checkAgain: number }> = {
  live: { label: "Website up to date", dot: "bg-green-500", text: "Visitors see everything that has been published.", checkAgain: 60_000 },
  updating: { label: "Updating the website…", dot: "animate-pulse bg-blue-500", text: "The website is being told about the latest changes. This takes a few seconds.", checkAgain: 1_000 },
  delayed: { label: "Website is late", dot: "bg-amber-500", text: "Your changes are saved, but the website hasn't confirmed them. It is being tried again by itself. If this lasts, send the message below to your developer.", checkAgain: 5_000 },
  off: { label: "Slow updates", dot: "bg-gray-400", text: "The website isn't connected for instant updates, so changes take up to 5 minutes. Your developer can connect it with REVALIDATION_SECRET.", checkAgain: 60_000 },
};

/** Whether visitors already see what was published, from any screen of the admin. */
export function WebsiteStatus() {
  const qc = useQueryClient();
  const [isOpen, setIsOpen] = useState(false);
  const canRefresh = usePermission("publish:website");
  const { data } = useQuery({
    queryKey: queryKeys.cacheRefresh,
    queryFn: cacheRefreshService.getStatus,
    staleTime: 0,
    refetchInterval: (query) => STATES[query.state.data?.data.state ?? "live"].checkAgain,
  });
  const refresh = useSafeMutation({
    mutationFn: cacheRefreshService.refreshAll,
    onSuccess: (response) => qc.setQueryData(queryKeys.cacheRefresh, response),
    onError: (error) => toast.error(getErrorMessage(error)),
  });
  if (!data) return null;
  const { state, lastError, lastRefreshedAt } = data.data;
  const { label, dot, text } = STATES[state];

  return (
    <>
      <button type="button" onClick={() => setIsOpen(true)} className="inline-flex items-center gap-2 rounded-lg px-2 py-1.5 text-xs text-gray-600 hover:bg-gray-100">
        <span className={cn("h-2 w-2 rounded-full", dot)} />
        <span role="status">{label}</span>
      </button>
      <Modal
        isOpen={isOpen}
        onClose={() => setIsOpen(false)}
        title={label}
        footer={
          canRefresh && state !== "off" ? (
            <div className="flex items-center justify-between gap-4">
              <p className="text-xs text-gray-500">Something still looks old? This rebuilds every page.</p>
              <Button variant="outline" size="sm" onClick={() => refresh.mutate()} isLoading={refresh.isPending}>
                Refresh whole website
              </Button>
            </div>
          ) : undefined
        }
      >
        <div className="space-y-3 text-sm text-gray-600">
          <p>{text}</p>
          {lastError && state === "delayed" && <p className="rounded-lg bg-gray-50 p-3 font-mono text-xs break-words">{lastError}</p>}
          {lastRefreshedAt && <p className="text-xs text-gray-500">Last updated {formatDateTime(lastRefreshedAt)}</p>}
        </div>
      </Modal>
    </>
  );
}
