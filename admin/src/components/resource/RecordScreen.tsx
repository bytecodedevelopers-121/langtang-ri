import type { ReactNode } from "react";
import type { UseQueryResult } from "@tanstack/react-query";
import { useNavigate } from "react-router-dom";
import { PageCard } from "@/components/layout/PageCard";
import { PageHeader } from "@/components/layout/PageHeader";
import { Alert } from "@/components/ui/Alert";
import { Button } from "@/components/ui/Button";
import { Skeleton } from "@/components/ui/Skeleton";
import { useBackTo } from "@/hooks/useBackTo";
import { usePageTitle } from "@/hooks/usePageTitle";
import { getErrorMessage, getErrorStatus } from "@/lib/apiError";
import type { ApiResponse } from "@/types/api.types";
import { WebsiteLink } from "./WebsiteLink";

interface RecordScreenProps<D> {
  query: UseQueryResult<ApiResponse<D>>;
  /** What it is, such as "package". */
  one: string;
  listPath: string;
  title: (record: D) => string;
  /** Its page on the public website, if it has one that can be seen now. */
  websiteUrl?: (record: D) => string | undefined;
  /** Names the list in the path above the title. */
  listName?: string;
  badge?: (record: D) => ReactNode;
  note?: (record: D) => ReactNode;
  /** Buttons next to the title. */
  actions?: (record: D) => ReactNode;
  /** The last thing that went wrong. */
  error?: string | null;
  onErrorClose?: () => void;
  children: (record: D) => ReactNode;
}

/** One record on its own page: loading, not found, failed, or its title with everything below it. */
export function RecordScreen<D>({ query, one, listPath, title, websiteUrl, listName, badge, note, actions, error, onErrorClose, children }: RecordScreenProps<D>) {
  const navigate = useNavigate();
  const backTo = useBackTo(listPath);
  const record = query.data?.data;
  const heading = record ? title(record) : one[0]!.toUpperCase() + one.slice(1);
  usePageTitle(heading);

  if (!record && query.isError) {
    const isMissing = getErrorStatus(query.error) === 404;
    return (
      <PageCard className="text-center">
        <p className="text-sm text-gray-600">{isMissing ? `This ${one} was not found. It may have been deleted.` : getErrorMessage(query.error)}</p>
        <div className="mt-4 flex justify-center gap-2">
          <Button variant="secondary" onClick={() => navigate(backTo)}>← Back</Button>
          {!isMissing && <Button onClick={() => query.refetch()} isLoading={query.isFetching}>Try again</Button>}
        </div>
      </PageCard>
    );
  }

  const url = record && websiteUrl?.(record);
  return (
    <div className="space-y-6">
      <PageHeader
        title={heading} isLoading={!record} backHref={backTo}
        breadcrumbs={listName ? [{ label: listName, href: backTo }, ...(record ? [{ label: heading }] : [])] : undefined}
        badge={record && badge?.(record)}
        note={record && note?.(record)}
        action={record && <>{url && <WebsiteLink href={url} />}{actions?.(record)}</>}
      />
      {error && <Alert variant="error" message={error} onClose={onErrorClose} />}
      {record ? children(record) : <PageCard><div className="grid gap-5 sm:grid-cols-2"><Skeleton className="h-9 w-full" count={4} /><Skeleton className="h-44 w-full" /></div></PageCard>}
    </div>
  );
}
