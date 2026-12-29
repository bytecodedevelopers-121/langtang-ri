import { Link, useLocation, useNavigate } from "react-router-dom";
import { PageCard } from "@/components/layout/PageCard";
import { PageHeader } from "@/components/layout/PageHeader";
import { ListFilters, type ListFilter } from "@/components/resource/ListFilters";
import { DataTable, type DataTableColumn } from "@/components/table/DataTable";
import { FilterChip } from "@/components/table/FilterChip";
import { Pagination } from "@/components/table/Pagination";
import { Alert } from "@/components/ui/Alert";
import { Badge } from "@/components/ui/Badge";
import { RefreshButton } from "@/components/ui/RefreshButton";
import { PATHS } from "@/constants/PATHS";
import { useBookings } from "@/hooks/queries/useBookings";
import { useListState } from "@/hooks/useListState";
import { usePageTitle } from "@/hooks/usePageTitle";
import { getErrorMessage } from "@/lib/apiError";
import { countryName } from "@/lib/countryName";
import { formatDate, formatDay } from "@/lib/formatDate";
import { formatMoney } from "@/lib/money";
import { BOOKING_STATUSES, PAYMENT_STATES, tripKind, type Booking } from "@/types/booking";

const toOptions = (labels: Record<string, { label: string }>) => Object.entries(labels).map(([value, { label }]) => ({ value, label }));

const FILTERS: ListFilter[] = [
  { name: "status", label: "Status", all: "Any status", options: toOptions(BOOKING_STATUSES) },
  { name: "payment", label: "Payment", all: "Any payment", options: toOptions(PAYMENT_STATES) },
  { name: "date", label: "Kind of trip", all: "Any kind of trip", options: [{ value: "group", label: "Group departures" }, { value: "own", label: "Private trips" }] },
];

const COLUMNS: DataTableColumn<Booking>[] = [
  {
    key: "trip",
    header: "Trip",
    render: ({ packageName, travelers, isGroupDate }) => (
      <div>
        <p className="text-gray-900">{packageName}</p>
        <p className="text-xs text-gray-500">{travelers} {travelers === 1 ? "traveller" : "travellers"} · {tripKind({ isGroupDate })}</p>
      </div>
    ),
  },
  { key: "startDate", header: "Starts", render: ({ startDate }) => <span className="whitespace-nowrap">{formatDay(startDate)}</span> },
  {
    key: "total",
    header: "Total",
    render: ({ total, paymentState, balance }) => (
      <div>
        <p className="tabular-nums text-gray-900">{formatMoney(total)}</p>
        {paymentState === "partial" && <p className="text-xs text-gray-500">{formatMoney(balance)} owed</p>}
      </div>
    ),
  },
  { key: "payment", header: "Payment", render: ({ paymentState }) => <Badge {...PAYMENT_STATES[paymentState]} /> },
  { key: "status", header: "Status", render: ({ status }) => <Badge {...BOOKING_STATUSES[status]} /> },
  { key: "createdAt", header: "Received", render: ({ createdAt }) => <span className="whitespace-nowrap">{formatDate(createdAt)}</span> },
];

export default function BookingsPage() {
  const navigate = useNavigate();
  const { pathname, search } = useLocation();
  const list = useListState();
  usePageTitle("Bookings");

  // Opened bookings come back to this same page of the list.
  const backHere = { state: { from: pathname + search } };
  const traveller: DataTableColumn<Booking> = {
    key: "traveller",
    header: "Traveller",
    render: ({ id, fullName, reference, country, status }) => (
      <div>
        <Link to={PATHS.BOOKING_DETAIL(id)} {...backHere} className={`text-gray-900 hover:underline ${status === "NEW" ? "font-semibold" : ""}`}>{fullName}</Link>
        <p className="text-xs text-gray-500">{reference} · {countryName(country)}</p>
      </div>
    ),
  };

  const filterValues = Object.fromEntries(["search", ...FILTERS.map(({ name }) => name), "packageId", "startDate"].map((name) => [name, list.get(name) || undefined]));
  const { data, isLoading, isError, error, isFetching, isPlaceholderData, refetch } = useBookings({ ...filterValues, page: list.page, perPage: 20 });
  const meta = data?.data.meta;
  // From the dashboard: only the bookings on one departure.
  const { packageId, startDate } = filterValues;
  const tripName = packageId && data?.data.items.find((booking) => booking.startDate === startDate)?.packageName;

  return (
    <div className="space-y-6">
      <PageHeader title="Bookings" action={<RefreshButton isFetching={isFetching} onRefresh={refetch} />} />
      {isError && <Alert variant="error" message={getErrorMessage(error)} />}
      <PageCard padding="sm">
        <ListFilters list={list} filters={FILTERS} searchPlaceholder="Name, email, phone or reference…" />
        {(packageId || startDate) && (
          <FilterChip
            label={`Only ${[tripName || (packageId && "one package"), startDate && `starting ${formatDay(startDate)}`].filter(Boolean).join(", ")}`}
            onClear={() => list.set({ packageId: "", startDate: "", date: "" })}
          />
        )}
        <DataTable
          columns={[traveller, ...COLUMNS]}
          data={data?.data.items ?? []}
          isLoading={isLoading}
          className={isPlaceholderData ? "opacity-60" : undefined}
          onRowClick={({ id }) => navigate(PATHS.BOOKING_DETAIL(id), backHere)}
          emptyMessage={Object.values(filterValues).some(Boolean) ? "Nothing matches. Try another search or filter." : "Bookings made on the website appear here."}
        />
        {meta && meta.total > 0 && (
          <Pagination page={meta.currentPage} totalPages={meta.totalPages} total={meta.total} limit={meta.perPage} onPageChange={list.setPage} isLoading={isPlaceholderData} />
        )}
      </PageCard>
    </div>
  );
}
