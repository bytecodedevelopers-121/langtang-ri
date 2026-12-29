import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Alert } from "@/components/ui/Alert";
import { Button } from "@/components/ui/Button";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { Drawer } from "@/components/ui/Drawer";
import { Skeleton } from "@/components/ui/Skeleton";
import { getErrorMessage } from "@/lib/apiError";
import { formatDateTime } from "@/lib/formatDate";
import { queryKeys } from "@/lib/queryKeys";
import { sitePageService } from "@/services/sitePage.service";
import type { SitePageRevision } from "@/types/sitePage";

interface HistoryDrawerProps {
  pageKey: string;
  canRestore: boolean;
  hasUnpublishedChanges: boolean;
  onClose: () => void;
  onRestore: (revision: SitePageRevision) => void;
}

export function HistoryDrawer({ pageKey, canRestore, hasUnpublishedChanges, onClose, onRestore }: HistoryDrawerProps) {
  const { data, isLoading, error } = useQuery({ queryKey: queryKeys.sitePages.history(pageKey), queryFn: () => sitePageService.getHistory(pageKey), staleTime: 0 });
  const [chosen, setChosen] = useState<SitePageRevision | null>(null);
  const revisions = data?.data ?? [];

  return (
    <Drawer isOpen onClose={onClose} title="Published versions" size="md">
      <p className="mb-4 text-sm text-gray-500">Each publish is kept here. Bringing one back only changes your draft, so you can look at it before visitors do.</p>
      {error && <Alert variant="error" message={getErrorMessage(error)} />}
      {isLoading && <Skeleton className="h-24 w-full" />}
      {data && revisions.length === 0 && <p className="text-sm text-gray-500">Nothing has been published yet.</p>}
      <ol className="divide-y divide-gray-100">
        {revisions.map((revision, index) => (
          <li key={revision.id} className="flex items-center justify-between gap-3 py-3">
            <div>
              <p className="text-sm font-medium text-gray-900">
                {revision.note ?? formatDateTime(revision.createdAt)}
                {index === 0 && <span className="ml-2 text-xs font-normal text-green-700">On the website</span>}
              </p>
              <p className="text-xs text-gray-500">{revision.note ? "As the website was built" : `Published by ${revision.createdBy ?? "a former user"}`}</p>
            </div>
            {canRestore && (
              <Button variant="outline" size="sm" aria-label={`Bring back: ${revision.note ?? formatDateTime(revision.createdAt)}`} onClick={() => (hasUnpublishedChanges ? setChosen(revision) : onRestore(revision))}>
                Bring back
              </Button>
            )}
          </li>
        ))}
      </ol>
      <ConfirmDialog
        isOpen={chosen !== null}
        title="Replace your draft?"
        message="Your changes that aren't published yet will be lost."
        confirmLabel="Replace draft"
        variant="warning"
        onCancel={() => setChosen(null)}
        onConfirm={() => {
          if (chosen) onRestore(chosen);
          setChosen(null);
        }}
      />
    </Drawer>
  );
}
