import { useState } from "react";
import { ContactMessageDrawer } from "@/components/contact/ContactMessageDrawer";
import { PageCard } from "@/components/layout/PageCard";
import { PageHeader } from "@/components/layout/PageHeader";
import { ListFilters, type ListFilter } from "@/components/resource/ListFilters";
import { DataTable, type DataTableColumn } from "@/components/table/DataTable";
import { Pagination } from "@/components/table/Pagination";
import { TableActions } from "@/components/table/TableActions";
import { Alert } from "@/components/ui/Alert";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Checkbox } from "@/components/ui/Checkbox";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { RefreshButton } from "@/components/ui/RefreshButton";
import {
  useBulkDeleteContacts,
  useContacts,
  useContactTypes,
  useDeleteContact,
  useMarkContactRead,
  useMarkContactUnread,
} from "@/hooks/queries/useContacts";
import { useListState } from "@/hooks/useListState";
import { usePageTitle } from "@/hooks/usePageTitle";
import { usePermission } from "@/hooks/usePermission";
import { getErrorMessage } from "@/lib/apiError";
import { formatDate } from "@/lib/formatDate";
import type { ContactMessage } from "@/types/contact";

const READ_FILTER: ListFilter = {
  name: "isRead",
  label: "Read or unread",
  all: "Read and unread",
  options: [{ value: "false", label: "Unread" }, { value: "true", label: "Read" }],
};

export default function ContactsPage() {
  const canModerate = usePermission("update:contact");
  const canDelete = usePermission("delete:contact");
  const list = useListState();
  usePageTitle("Contact Messages");

  const [deleteTarget, setDeleteTarget] = useState<ContactMessage | null>(null);
  const [selectedIds, setSelectedIds] = useState<ReadonlySet<string>>(new Set());
  const [showBulkDelete, setShowBulkDelete] = useState(false);

  const filterValues = {
    search: list.get("search") || undefined,
    isRead: list.get("isRead") ? list.get("isRead") === "true" : undefined,
    type: list.get("type") || undefined,
  };
  const { data, isLoading, isError, error, isFetching, isPlaceholderData, refetch } = useContacts({ ...filterValues, page: list.page, perPage: 15 });
  const contacts = data?.data.items ?? [];
  const meta = data?.data.meta;
  const { data: types } = useContactTypes();
  const typeFilter: ListFilter = { name: "type", label: "Type", all: "All types", options: (types?.data ?? []).map((type) => ({ value: type, label: type })) };

  const markRead = useMarkContactRead();
  const markUnread = useMarkContactUnread();
  const deleteContact = useDeleteContact();
  const bulkDeleteContacts = useBulkDeleteContacts();
  const failed = [markRead, markUnread, deleteContact, bulkDeleteContacts].find((mutation) => mutation.isError);

  // The open message is in the address, so the dashboard can link to it. The list stays on its page.
  const show = (message: string) => list.set({ message, page: list.page > 1 ? String(list.page) : "" });

  const select = (ids: string[], isSelected: boolean) =>
    setSelectedIds((current) => new Set(isSelected ? [...current, ...ids] : [...current].filter((id) => !ids.includes(id))));
  const isPageSelected = contacts.length > 0 && contacts.every(({ id }) => selectedIds.has(id));

  const selectColumn: DataTableColumn<ContactMessage> = {
    key: "select",
    header: <Checkbox checked={isPageSelected} onChange={() => select(contacts.map(({ id }) => id), !isPageSelected)} aria-label="Select all on page" />,
    render: ({ id, name }) => <Checkbox checked={selectedIds.has(id)} onChange={() => select([id], !selectedIds.has(id))} aria-label={`Select ${name}`} />,
  };

  const columns: DataTableColumn<ContactMessage>[] = [
    ...(canDelete ? [selectColumn] : []),
    {
      key: "sender",
      header: "Sender",
      render: ({ id, name, email, isRead }) => (
        <div>
          <button type="button" onClick={() => show(id)} className={`text-left hover:underline ${isRead ? "text-gray-700" : "font-semibold text-gray-900"}`}>
            {name}
          </button>
          <div className="text-xs text-gray-500">{email}</div>
        </div>
      ),
    },
    { key: "type", header: "Type", render: ({ type }) => <span className="text-gray-700">{type}</span> },
    { key: "message", header: "Message", render: ({ message }) => <span className="line-clamp-2 max-w-md text-gray-600">{message}</span> },
    { key: "isRead", header: "Status", render: ({ isRead }) => <Badge label={isRead ? "Read" : "Unread"} variant={isRead ? "gray" : "blue"} /> },
    { key: "createdAt", header: "Received", render: ({ createdAt }) => <span className="whitespace-nowrap">{formatDate(createdAt)}</span> },
    {
      key: "actions",
      header: "Actions",
      render: (contact) => (
        <div className="flex items-center gap-1">
          {canModerate && (
            <Button variant="ghost" size="sm" className="whitespace-nowrap" onClick={() => (contact.isRead ? markUnread : markRead).mutate(contact.id)}>
              {contact.isRead ? "Mark unread" : "Mark read"}
            </Button>
          )}
          <TableActions onDelete={() => setDeleteTarget(contact)} canDelete={canDelete} />
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader title="Contact Messages" action={<RefreshButton isFetching={isFetching} onRefresh={refetch} />} />

      {isError && <Alert variant="error" message={getErrorMessage(error)} />}
      {failed && <Alert variant="error" message={getErrorMessage(failed.error)} onClose={failed.reset} />}

      <PageCard padding="sm">
        <ListFilters list={list} filters={[READ_FILTER, typeFilter]} searchPlaceholder="Search messages…" />
        {canDelete && selectedIds.size > 0 && (
          <Button variant="danger" size="sm" className="mb-4" onClick={() => setShowBulkDelete(true)}>
            Delete selected ({selectedIds.size})
          </Button>
        )}
        <DataTable
          columns={columns}
          data={contacts}
          isLoading={isLoading}
          className={isPlaceholderData ? "opacity-60" : undefined}
          onRowClick={({ id }) => show(id)}
          emptyMessage={
            Object.values(filterValues).some((value) => value !== undefined)
              ? "Nothing matches. Try another search or filter."
              : "Messages sent from the website appear here."
          }
        />
        {meta && meta.total > 0 && (
          <Pagination page={meta.currentPage} totalPages={meta.totalPages} total={meta.total} limit={meta.perPage} onPageChange={list.setPage} isLoading={isPlaceholderData} />
        )}
      </PageCard>

      <ContactMessageDrawer id={list.get("message")} onClose={() => show("")} />

      <ConfirmDialog
        isOpen={!!deleteTarget}
        title="Delete message"
        message={`Delete the message from "${deleteTarget?.name}"? This can't be undone.`}
        onConfirm={() =>
          deleteTarget &&
          deleteContact.mutate(deleteTarget.id, { onSuccess: () => select([deleteTarget.id], false), onSettled: () => setDeleteTarget(null) })
        }
        onCancel={() => setDeleteTarget(null)}
        isLoading={deleteContact.isPending}
      />
      <ConfirmDialog
        isOpen={showBulkDelete}
        title="Delete messages"
        message={`Delete ${selectedIds.size} selected ${selectedIds.size === 1 ? "message" : "messages"}? This can't be undone.`}
        onConfirm={() =>
          bulkDeleteContacts.mutate([...selectedIds], { onSuccess: () => setSelectedIds(new Set()), onSettled: () => setShowBulkDelete(false) })
        }
        onCancel={() => setShowBulkDelete(false)}
        isLoading={bulkDeleteContacts.isPending}
      />
    </div>
  );
}
