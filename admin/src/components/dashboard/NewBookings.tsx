import { DashboardPanel, DashboardRow } from "@/components/dashboard/DashboardPanel";
import { PATHS } from "@/constants/PATHS";
import { useBookings } from "@/hooks/queries/useBookings";
import { formatDay, timeAgo } from "@/lib/formatDate";
import { formatMoney } from "@/lib/money";

export function NewBookings() {
  const query = useBookings({ status: "NEW", page: 1, perPage: 5 });
  return (
    <DashboardPanel
      title="New bookings"
      total={query.data?.data.meta.total}
      seeAll={`${PATHS.BOOKINGS}?status=NEW&date=all`}
      query={query}
      items={query.data?.data.items}
      emptyMessage="No new bookings. You're all caught up."
    >
      {({ id, fullName, packageName, startDate, total, createdAt }) => (
        <DashboardRow key={id} to={PATHS.BOOKING_DETAIL(id)} title={fullName} detail={`${packageName} · ${formatDay(startDate)}`}>
          <span className="block text-gray-900 tabular-nums">{formatMoney(total)}</span>
          <span className="block text-xs leading-5">{timeAgo(createdAt)}</span>
        </DashboardRow>
      )}
    </DashboardPanel>
  );
}
