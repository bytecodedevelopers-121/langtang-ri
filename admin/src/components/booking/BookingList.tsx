import { Link, useLocation, useNavigate } from "react-router-dom";
import { Layers, PlaneTakeoff, UserRound } from "lucide-react";
import { Tabs } from "@/components/layout/Tabs";
import { ListFilters, type ListFilter } from "@/components/resource/ListFilters";
import { DataTable, type DataTableColumn } from "@/components/table/DataTable";
import { FilterChip } from "@/components/table/FilterChip";
import { Pagination } from "@/components/table/Pagination";
import { Alert } from "@/components/ui/Alert";
import { Badge } from "@/components/ui/Badge";
import { PATHS } from "@/constants/PATHS";
import { useBookings, useNewBookingCount } from "@/hooks/queries/useBookings";
import { useListState } from "@/hooks/useListState";
import { getErrorMessage } from "@/lib/apiError";
import { countryName } from "@/lib/countryName";
import { formatDate, formatDay } from "@/lib/formatDate";
import { formatMoney } from "@/lib/money";
import type { SavedDeparture } from "@/types/package";
import { BOOKING_STATUSES, PAYMENT_STATES, tripKind, type Booking } from "@/types/booking";

const toOptions = (labels: Record<string, { label: string }>) => Object.entries(labels).map(([value, { label }]) => ({ value, label }));

const FILTERS: ListFilter[] = [
  { name: "status", label: "Status", all: "Any status", options: toOptions(BOOKING_STATUSES) },
  { name: "payment", label: "Payment", all: "Any payment", options: toOptions(PAYMENT_STATES) },
];

const people = (count: number) => `${count} ${count === 1 ? "traveller" : "travellers"}`;

const DETAILS: DataTableColumn<Booking>[] = [
  { key: "startDate", header: "Starts", render: ({ startDate }) => <span className="whitespace-nowrap">{formatDay(startDate)}</span> },
  {
    key: "total",
    header: "Total",
    render: ({ total, paymentState, balance }) => (
      <div>
        <p className="tabular-nums text-gray-900">{formatMoney(total)}</p>
        {paymentState === "partial" && <p className="text-xs text-gray-500">{formatMoney(balance)} still owed</p>}
      </div>
    ),
  },
  { key: "payment", header: "Payment", render: ({ paymentState }) => <Badge {...PAYMENT_STATES[paymentState]} /> },
  { key: "status", header: "Status", render: ({ status }) => <Badge {...BOOKING_STATUSES[status]} /> },
  { key: "createdAt", header: "Received", render: ({ createdAt }) => <span className="whitespace-nowrap">{formatDate(createdAt)}</span> },
];

interface BookingListProps {
  /** Only the bookings of this package. Without it, of every package. */
  trip?: { id: string; departures: SavedDeparture[] };
}

/** Bookings, with group departures and private trips apart. Its tab, filters and page are kept in the address. */
export function BookingList({ trip }: BookingListProps) {
  const navigate = useNavigate();
  const { pathname, search } = useLocation();
  const list = useListState();

  const kind = ["own", "all"].find((value) => value === list.get("date")) ?? "group";
  const packageId = trip?.id ?? (list.get("packageId") || undefined);
  const startDate = list.get("startDate") || undefined;
  const couponId = list.get("couponId") || undefined;
  const newOnDepartures = useNewBookingCount({ packageId, date: "group" });
  const newPrivate = useNewBookingCount({ packageId, date: "own" });

  const chosen = Object.fromEntries(["search", ...FILTERS.map(({ name }) => name)].map((name) => [name, list.get(name) || undefined]));
  const { data, isLoading, isError, error, isPlaceholderData } = useBookings({ ...chosen, packageId, startDate, couponId, date: kind === "all" ? undefined : kind, page: list.page, perPage: 20 });
  const items = data?.data.items ?? [];
  const meta = data?.data.meta;

  // Opened bookings come back to this same list.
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
  const tripColumn: DataTableColumn<Booking> = {
    key: "trip",
    header: trip ? "Group" : "Trip",
    render: ({ packageName, travelers, isGroupDate }) => (
      <div>
        {!trip && <p className="text-gray-900">{packageName}</p>}
        <p className={trip ? "whitespace-nowrap text-gray-900" : "text-xs text-gray-500"}>{people(travelers)}{kind === "all" && ` · ${tripKind({ isGroupDate })}`}</p>
      </div>
    ),
  };

  const departures = trip?.departures ?? [];
  const departureFilter: ListFilter = {
    name: "startDate",
    label: "Departure",
    all: "Every departure",
    options: departures.map((departure) => ({ value: departure.startDate, label: `${formatDay(departure.startDate)} (${departure.booked} of ${departure.booked + departure.spotsLeft} booked)` })),
  };
  const filters = kind === "group" && departures.length > 0 ? [departureFilter, ...FILTERS] : FILTERS;
  // The departures to choose from already say which one it is.
  const isNamedByFilter = kind === "group" && departures.some((departure) => departure.startDate === startDate);
  const narrowedTo = [
    !trip && packageId && (items.find((booking) => booking.packageId === packageId)?.packageName ?? "one package"),
    startDate && `starting ${formatDay(startDate)}`,
    couponId && `with the code ${items.find((booking) => booking.couponId === couponId)?.promoCode ?? "of one coupon"}`,
  ].filter(Boolean);

  const empty = Object.values(chosen).some(Boolean) || startDate || couponId || (packageId && !trip)
    ? "Nothing matches. Try another search or filter."
    : { group: "No bookings on group departures yet.", own: "No private trips booked yet.", all: "Bookings made on the website appear here." }[kind];

  return (
    <div className="space-y-4">
      <Tabs
        value={kind}
        // Its dates belong to one kind, so they don't come along.
        onChange={(value) => list.set({ date: value === "group" ? "" : value, startDate: "" })}
        tabs={[
          { value: "group", label: "Group departures", icon: PlaneTakeoff, newCount: newOnDepartures },
          { value: "own", label: "Private trips", icon: UserRound, newCount: newPrivate },
          { value: "all", label: "All", icon: Layers },
        ]}
      />
      {isError && <Alert variant="error" message={getErrorMessage(error)} />}
      <div>
        <ListFilters list={list} filters={filters} searchPlaceholder="Name, email, phone or reference…" />
        {narrowedTo.length > 0 && !isNamedByFilter && <FilterChip label={`Only ${narrowedTo.join(", ")}`} onClear={() => list.set({ packageId: "", startDate: "", couponId: "", date: kind === "group" ? "" : kind })} />}
        <DataTable
          columns={[traveller, tripColumn, ...DETAILS]}
          data={items}
          isLoading={isLoading}
          className={isPlaceholderData ? "opacity-60" : undefined}
          onRowClick={({ id }) => navigate(PATHS.BOOKING_DETAIL(id), backHere)}
          emptyMessage={empty}
        />
        {meta && meta.total > 0 && (
          <Pagination page={meta.currentPage} totalPages={meta.totalPages} total={meta.total} limit={meta.perPage} onPageChange={list.setPage} isLoading={isPlaceholderData} />
        )}
      </div>
    </div>
  );
}
