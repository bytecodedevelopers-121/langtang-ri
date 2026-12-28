import { useEffect, useState, type ReactNode } from "react";
import { ArrowUpDown } from "lucide-react";
import { useLocation, useNavigate } from "react-router-dom";
import { PageCard } from "@/components/layout/PageCard";
import { PageHeader } from "@/components/layout/PageHeader";
import { Tabs } from "@/components/layout/Tabs";
import { DataTable, type DataTableColumn } from "@/components/table/DataTable";
import { Pagination } from "@/components/table/Pagination";
import { TableActions } from "@/components/table/TableActions";
import { Alert } from "@/components/ui/Alert";
import { Button } from "@/components/ui/Button";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { RefreshButton } from "@/components/ui/RefreshButton";
import { Switch } from "@/components/ui/Switch";
import { TypedConfirmDialog } from "@/components/ui/TypedConfirmDialog";
import { useListState } from "@/hooks/useListState";
import { usePageTitle } from "@/hooks/usePageTitle";
import { usePermission } from "@/hooks/usePermission";
import { getErrorMessage } from "@/lib/apiError";
import type { ListParams, ResourceHooks, WithId } from "@/lib/resource";
import { ListFilters, type ListFilter } from "./ListFilters";
import { ReorderPanel } from "./ReorderPanel";

const PER_PAGE = 20;
const SHOWN_FILTER: ListFilter = {
  name: "isActive",
  label: "Shown on the website",
  all: "Shown and hidden",
  options: [
    { value: "true", label: "On the website" },
    { value: "false", label: "Hidden" },
  ],
};

interface ListScreenProps<T extends WithId & { isActive: boolean }> {
  // The list never sends a form, so what that contains doesn't matter here.
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  hooks: ResourceHooks<T, any, any>;
  title: string;
  /** What one of them is called, such as "package". */
  one: string;
  /** The second half of its permissions, such as "package" in "create:package". */
  subject: string;
  label: (item: T) => string;
  /** The first column is the label; these come after it, before the on/off switch. */
  columns: DataTableColumn<T>[];
  createPath: string;
  editPath: (id: string) => string;
  websiteUrl?: (item: T) => string | undefined;
  filters?: ListFilter[];
  /** Sent with every request, such as the open tab. */
  params?: ListParams;
  /** Above the filters. */
  tabs?: ReactNode;
  /** Follows "Delete X?". */
  deleteWarning: string;
  canReorder?: boolean;
  /** Deleted ones can be restored from a second tab. */
  hasTrash?: boolean;
}

/** Every content list: search, filters, on/off switch, order, delete and pages. What it shows is kept in the address. */
export function ListScreen<T extends WithId & { isActive: boolean }>({
  hooks, title, one, subject, label, columns, createPath, editPath, websiteUrl, filters = [], params, tabs, deleteWarning, canReorder, hasTrash,
}: ListScreenProps<T>) {
  const navigate = useNavigate();
  const { pathname, search: query } = useLocation();
  const canCreate = usePermission(`create:${subject}`);
  const canEdit = usePermission(`update:${subject}`);
  const canDelete = usePermission(`delete:${subject}`);
  const list = useListState();
  const [deleting, setDeleting] = useState<T | null>(null);
  const [erasing, setErasing] = useState<T | null>(null);
  const [isReordering, setIsReordering] = useState(false);
  const [error, setError] = useState<string | null>(null);
  usePageTitle(title);

  const isTrash = Boolean(hasTrash) && list.get("view") === "trash";
  const allFilters = [...filters, SHOWN_FILTER];
  const { data, isLoading, isError, error: loadError, isFetching, isPlaceholderData, refetch } = hooks.useList({
    ...params,
    page: list.page,
    perPage: PER_PAGE,
    ...Object.fromEntries(["search", ...allFilters.map(({ name }) => name)].map((name) => [name, list.get(name) || undefined])),
    ...(isTrash && { includeTrashed: true }),
  });
  const setActive = hooks.useSetActive();
  const remove = hooks.useRemove();
  const restore = hooks.useRestore();
  const hardDelete = hooks.useHardDelete();
  const items = data?.data.items ?? [];
  const meta = data?.data.meta;

  // Deleting the last one on the last page leaves that page empty.
  const lastPage = meta && !isPlaceholderData ? Math.max(1, meta.totalPages) : undefined;
  useEffect(() => {
    if (lastPage && list.page > lastPage) list.setPage(lastPage);
  }, [lastPage, list]);

  const showError = { onError: (err: unknown) => setError(getErrorMessage(err)) };
  const openItem = (item: T) => navigate(editPath(item.id), { state: { from: pathname + query } });
  const addButton = canCreate && <Button onClick={() => navigate(createPath)}>+ Add {one}</Button>;
  const isFiltered = Boolean(list.get("search")) || allFilters.some(({ name }) => list.get(name));

  const allColumns: DataTableColumn<T>[] = [
    { key: "label", header: "Name", render: (item) => <span className="font-medium text-gray-900">{label(item)}</span> },
    ...columns,
    ...(isTrash
      ? []
      : [
          {
            key: "isActive",
            header: "On website",
            render: (item: T) => (
              <Switch
                checked={item.isActive}
                label={`Show ${label(item)} on the website`}
                disabled={!canEdit || (setActive.isPending && setActive.variables.id === item.id)}
                onChange={(isActive) => {
                  setError(null);
                  setActive.mutate({ id: item.id, isActive }, showError);
                }}
              />
            ),
          },
        ]),
    {
      key: "actions",
      header: "Actions",
      render: (item) =>
        isTrash ? (
          <TableActions
            onRestore={canEdit ? () => restore.mutate(item.id, showError) : undefined}
            onHardDelete={canDelete ? () => setErasing(item) : undefined}
            isRestoring={restore.isPending}
          />
        ) : (
          <TableActions
            onEdit={canEdit ? () => openItem(item) : undefined}
            onDelete={canDelete ? () => setDeleting(item) : undefined}
            websiteUrl={item.isActive ? websiteUrl?.(item) : undefined}
          />
        ),
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title={title}
        action={
          <>
            <RefreshButton isFetching={isFetching} onRefresh={refetch} />
            {canReorder && canEdit && (
              <Button variant="outline" leftIcon={<ArrowUpDown className="h-4 w-4" />} onClick={() => setIsReordering(true)}>Change order</Button>
            )}
            {addButton}
          </>
        }
      />

      {isError && <Alert variant="error" message={getErrorMessage(loadError)} />}
      {error && <Alert variant="error" message={error} onClose={() => setError(null)} />}

      <PageCard padding="sm">
        {tabs && <div className="mb-4">{tabs}</div>}
        {hasTrash && (
          <div className="mb-4">
            <Tabs
              tabs={[{ value: "", label: "All" }, { value: "trash", label: "Trash" }]}
              value={isTrash ? "trash" : ""}
              onChange={(view) => list.set({ view })}
            />
          </div>
        )}
        <ListFilters list={list} filters={isTrash ? filters : allFilters} searchPlaceholder={`Search ${title.toLowerCase()}…`} />
        <DataTable
          columns={allColumns}
          data={items}
          isLoading={isLoading}
          className={isPlaceholderData ? "opacity-60" : undefined}
          onRowClick={canEdit && !isTrash ? openItem : undefined}
          emptyMessage={isFiltered ? "Nothing matches. Try another search or filter." : isTrash ? "Trash is empty." : "Nothing here yet."}
          emptyAction={!isFiltered && !isTrash ? addButton || undefined : undefined}
        />
        {meta && meta.total > 0 && (
          <Pagination page={meta.currentPage} totalPages={meta.totalPages} total={meta.total} limit={meta.perPage} onPageChange={list.setPage} isLoading={isPlaceholderData} />
        )}
      </PageCard>

      <ConfirmDialog
        isOpen={!!deleting}
        title={`Delete ${one}`}
        message={deleting ? `Delete "${label(deleting)}"? ${deleteWarning}` : ""}
        onConfirm={() => {
          setError(null);
          if (deleting) remove.mutate(deleting.id, { ...showError, onSettled: () => setDeleting(null) });
        }}
        onCancel={() => setDeleting(null)}
        isLoading={remove.isPending}
      />
      {hasTrash && (
        <TypedConfirmDialog
          isOpen={!!erasing}
          title={`Delete ${one} for good`}
          message={erasing ? `"${label(erasing)}" will be erased, with its search details and image links.` : ""}
          confirmText="DELETE"
          onConfirm={() => {
            setError(null);
            if (erasing) hardDelete.mutate(erasing.id, { ...showError, onSettled: () => setErasing(null) });
          }}
          onClose={() => setErasing(null)}
          isLoading={hardDelete.isPending}
        />
      )}
      {isReordering && <ReorderPanel hooks={hooks} title={`Order of ${title.toLowerCase()}`} params={params} label={label} onClose={() => setIsReordering(false)} />}
    </div>
  );
}
