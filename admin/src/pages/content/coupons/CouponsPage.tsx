import { useEffect, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { PageCard } from "@/components/layout/PageCard";
import { PageHeader } from "@/components/layout/PageHeader";
import { ListFilters, type ListFilter } from "@/components/resource/ListFilters";
import { DataTable, type DataTableColumn } from "@/components/table/DataTable";
import { Pagination } from "@/components/table/Pagination";
import { TableActions } from "@/components/table/TableActions";
import { Alert } from "@/components/ui/Alert";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { RefreshButton } from "@/components/ui/RefreshButton";
import { PATHS } from "@/constants/PATHS";
import { useCoupons, useDeleteCoupon } from "@/hooks/queries/useCoupons";
import { useListState } from "@/hooks/useListState";
import { usePageTitle } from "@/hooks/usePageTitle";
import { usePermission } from "@/hooks/usePermission";
import { useSave } from "@/hooks/useSave";
import { getErrorMessage } from "@/lib/apiError";
import { formatDay } from "@/lib/formatDate";
import { formatMoney } from "@/lib/money";
import { COUPON_STATES, usesOf, type Coupon } from "@/types/coupon";

const STATE_FILTER: ListFilter = { name: "state", label: "State", all: "Any state", options: Object.entries(COUPON_STATES).map(([value, { label }]) => ({ value, label })) };

function datesOf({ startsOn, endsOn }: Coupon) {
  if (startsOn && endsOn) return `${formatDay(startsOn)} – ${formatDay(endsOn)}`;
  if (startsOn) return `From ${formatDay(startsOn)}`;
  return endsOn ? `Until ${formatDay(endsOn)}` : "Always";
}

function packagesOf({ packages }: Coupon) {
  if (!packages) return "Every package";
  return packages.length === 1 ? packages[0]!.name : packages.length === 0 ? "None left" : `${packages.length} packages`;
}

const DETAILS: DataTableColumn<Coupon>[] = [
  {
    key: "discount",
    header: "Discount",
    render: ({ type, value, maxDiscount, minSubtotal }) => (
      <div className="whitespace-nowrap">
        <p className="tabular-nums text-gray-900">{type === "PERCENT" ? `${value}%` : formatMoney(value)}{maxDiscount !== null && `, up to ${formatMoney(maxDiscount)}`}</p>
        {minSubtotal > 0 && <p className="text-xs text-gray-500">From {formatMoney(minSubtotal)}</p>}
      </div>
    ),
  },
  { key: "packages", header: "For", render: packagesOf },
  { key: "dates", header: "Dates", render: (coupon) => <span className="whitespace-nowrap">{datesOf(coupon)}</span> },
  {
    key: "used",
    header: "Used",
    render: (coupon) => (
      <div className="whitespace-nowrap tabular-nums">
        <p className="text-gray-900">{usesOf(coupon)}</p>
        {coupon.totalDiscount > 0 && <p className="text-xs text-gray-500">{formatMoney(coupon.totalDiscount)} off</p>}
      </div>
    ),
  },
  { key: "state", header: "State", render: ({ state }) => <Badge {...COUPON_STATES[state]} /> },
];

/** Codes that travellers type in on the booking page. */
export default function CouponsPage() {
  usePageTitle("Coupons");
  const navigate = useNavigate();
  const { pathname, search: query } = useLocation();
  const canCreate = usePermission("create:coupon");
  const canDelete = usePermission("delete:coupon");
  const list = useListState();
  const [deleting, setDeleting] = useState<Coupon | null>(null);
  const remove = useDeleteCoupon();
  const { save, error, clearError } = useSave();

  const [search, state] = [list.get("search"), list.get("state")];
  const { data, isLoading, isError, error: loadError, isFetching, isPlaceholderData, refetch } = useCoupons({ page: list.page, perPage: 20, search: search || undefined, state: state || undefined });
  const meta = data?.data.meta;

  // Deleting the last one on the last page leaves that page empty.
  const lastPage = meta && !isPlaceholderData ? Math.max(1, meta.totalPages) : undefined;
  useEffect(() => {
    if (lastPage && list.page > lastPage) list.setPage(lastPage);
  }, [lastPage, list]);

  const backHere = { state: { from: pathname + query } };
  const addButton = canCreate && <Button onClick={() => navigate(PATHS.COUPON_CREATE)}>+ Add coupon</Button>;
  const code: DataTableColumn<Coupon> = {
    key: "code",
    header: "Code",
    render: (coupon) => (
      <div>
        <Link to={PATHS.COUPON_DETAIL(coupon.id)} {...backHere} className="font-medium text-gray-900 hover:underline">{coupon.code}</Link>
        <p className="text-xs text-gray-500">{coupon.name}</p>
      </div>
    ),
  };
  // One with bookings can only be turned off.
  const actions: DataTableColumn<Coupon> = { key: "actions", header: "Actions", render: (coupon) => coupon.bookings === 0 && <TableActions onDelete={() => setDeleting(coupon)} /> };

  return (
    <div className="space-y-6">
      <PageHeader title="Coupons" action={<><RefreshButton isFetching={isFetching} onRefresh={refetch} />{addButton}</>} />
      {isError && <Alert variant="error" message={getErrorMessage(loadError)} />}
      {error && <Alert variant="error" message={error} onClose={clearError} />}
      <PageCard padding="sm">
        <ListFilters list={list} filters={[STATE_FILTER]} searchPlaceholder="Code or name…" />
        <DataTable
          columns={[code, ...DETAILS, ...(canDelete ? [actions] : [])]}
          data={data?.data.items ?? []}
          isLoading={isLoading}
          className={isPlaceholderData ? "opacity-60" : undefined}
          onRowClick={({ id }) => navigate(PATHS.COUPON_DETAIL(id), backHere)}
          emptyMessage={search || state ? "Nothing matches. Try another search or filter." : "No coupons. The booking page doesn’t ask for a code."}
          emptyAction={!search && !state ? addButton || undefined : undefined}
        />
        {meta && meta.total > 0 && <Pagination page={meta.currentPage} totalPages={meta.totalPages} total={meta.total} limit={meta.perPage} onPageChange={list.setPage} isLoading={isPlaceholderData} />}
      </PageCard>
      <ConfirmDialog
        isOpen={!!deleting}
        title="Delete coupon"
        message={deleting ? `Delete "${deleting.code}"? Travellers can’t use it any more.` : ""}
        onConfirm={async () => {
          if (deleting) await save(remove.mutateAsync)(deleting.id);
          setDeleting(null);
        }}
        onCancel={() => setDeleting(null)}
        isLoading={remove.isPending}
      />
    </div>
  );
}
