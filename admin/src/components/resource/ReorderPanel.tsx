import { useMemo } from "react";
import { Alert } from "@/components/ui/Alert";
import { ReorderDrawer } from "@/components/ui/ReorderDrawer";
import { useSave } from "@/hooks/useSave";
import { getErrorMessage } from "@/lib/apiError";
import type { ListParams, ResourceHooks, WithId } from "@/lib/resource";

interface ReorderPanelProps<T extends WithId> {
  hooks: Pick<ResourceHooks<T, unknown, unknown>, "useEverything" | "useReorder">;
  title: string;
  /** Which part of the list to put in order. */
  params?: ListParams;
  label: (item: T) => string;
  onClose: () => void;
}

export function ReorderPanel<T extends WithId & { isActive: boolean }>({ hooks, title, params, label, onClose }: ReorderPanelProps<T>) {
  const { data, isError, error, isFetching } = hooks.useEverything(params);
  const reorder = hooks.useReorder();
  const saving = useSave();
  const message = saving.error ?? (isError ? getErrorMessage(error) : null);
  // The panel starts over when it gets a new list, so only make one when the data changes.
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const items = useMemo(() => (data ?? []).map((item) => ({ id: item.id, label: label(item), isActive: item.isActive })), [data]);

  return (
    <ReorderDrawer
      title={title}
      items={items}
      isLoading={isFetching && !data}
      alert={message && <Alert variant="error" message={message} />}
      onClose={onClose}
      onSave={saving.save(reorder.mutateAsync, onClose)}
      isSaving={reorder.isPending}
    />
  );
}
