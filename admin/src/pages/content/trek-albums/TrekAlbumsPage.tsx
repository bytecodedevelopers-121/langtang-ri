import { PageCard } from "@/components/layout/PageCard";
import { PageHeader } from "@/components/layout/PageHeader";
import { ListFilters, type ListFilter } from "@/components/resource/ListFilters";
import { DataTable, type DataTableColumn } from "@/components/table/DataTable";
import { Pagination } from "@/components/table/Pagination";
import { TrekAlbumDrawer } from "@/components/trek-album/TrekAlbumDrawer";
import { Alert } from "@/components/ui/Alert";
import { Badge } from "@/components/ui/Badge";
import { RefreshButton } from "@/components/ui/RefreshButton";
import { useTrekAlbums } from "@/hooks/queries/useTrekAlbums";
import { useListState } from "@/hooks/useListState";
import { usePageTitle } from "@/hooks/usePageTitle";
import { getErrorMessage } from "@/lib/apiError";
import { formatDate } from "@/lib/formatDate";
import { TREK_ALBUM_STATUSES, type TrekAlbum } from "@/types/trekAlbum";

const STATUS_FILTER: ListFilter = {
  name: "status",
  label: "Status",
  all: "Any status",
  options: Object.entries(TREK_ALBUM_STATUSES).map(([value, { label }]) => ({ value, label })),
};

/** Photo albums sent in by travellers. */
export default function TrekAlbumsPage() {
  const list = useListState();
  usePageTitle("Trek Albums");

  const filterValues = { search: list.get("search") || undefined, status: list.get("status") || undefined };
  const { data, isLoading, isError, error, isFetching, isPlaceholderData, refetch } = useTrekAlbums({ ...filterValues, page: list.page, perPage: 15 });
  const meta = data?.data.meta;
  // The list stays on its page while an album is open.
  const show = (album: string) => list.set({ album, page: list.page > 1 ? String(list.page) : "" });

  const columns: DataTableColumn<TrekAlbum>[] = [
    {
      key: "album",
      header: "Album",
      render: ({ id, trekName, name, country, status, photos }) => (
        <div className="flex items-center gap-3">
          {photos[0] && <img src={photos[0].url} alt="" loading="lazy" className="size-12 shrink-0 rounded-lg object-cover" />}
          <div>
            <button type="button" onClick={() => show(id)} className={`text-left text-gray-900 hover:underline ${status === "NEW" ? "font-semibold" : ""}`}>{trekName}</button>
            <p className="text-xs text-gray-500">{[name, country].filter(Boolean).join(" · ")}</p>
          </div>
        </div>
      ),
    },
    { key: "photos", header: "Photos", render: ({ photos }) => photos.length },
    { key: "status", header: "Status", render: ({ status }) => <Badge {...TREK_ALBUM_STATUSES[status]} /> },
    { key: "createdAt", header: "Received", render: ({ createdAt }) => <span className="whitespace-nowrap">{formatDate(createdAt)}</span> },
  ];

  return (
    <div className="space-y-6">
      <PageHeader title="Trek Albums" action={<RefreshButton isFetching={isFetching} onRefresh={refetch} />} />
      {isError && <Alert variant="error" message={getErrorMessage(error)} />}
      <PageCard padding="sm">
        <ListFilters list={list} filters={[STATUS_FILTER]} searchPlaceholder="Traveller or trek…" />
        <DataTable
          columns={columns}
          data={data?.data.items ?? []}
          isLoading={isLoading}
          className={isPlaceholderData ? "opacity-60" : undefined}
          onRowClick={({ id }) => show(id)}
          emptyMessage={filterValues.search || filterValues.status ? "Nothing matches. Try another search or filter." : "Albums that travellers send from the website appear here."}
        />
        {meta && meta.total > 0 && (
          <Pagination page={meta.currentPage} totalPages={meta.totalPages} total={meta.total} limit={meta.perPage} onPageChange={list.setPage} isLoading={isPlaceholderData} />
        )}
      </PageCard>
      <TrekAlbumDrawer id={list.get("album")} onClose={() => show("")} />
    </div>
  );
}
