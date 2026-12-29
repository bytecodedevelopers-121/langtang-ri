import { DashboardPanel, DashboardRow } from "@/components/dashboard/DashboardPanel";
import { PATHS } from "@/constants/PATHS";
import { useUpcomingDepartures } from "@/hooks/queries/useBookings";
import { formatDay } from "@/lib/formatDate";
import type { UpcomingDeparture } from "@/types/booking";

const bookingsOf = ({ packageId, packageName, startDate, spotsLeft }: UpcomingDeparture) =>
  `${PATHS.BOOKINGS}?${new URLSearchParams({ ...(packageId ? { packageId } : { search: packageName }), startDate, ...(spotsLeft !== null && { date: "group" }) })}`;

const placesLeft = ({ spotsLeft }: UpcomingDeparture) => {
  if (spotsLeft === null) return "Private trip";
  if (spotsLeft === 0) return "Full";
  return `${spotsLeft} ${spotsLeft === 1 ? "place" : "places"} left`;
};

export function UpcomingDepartures() {
  const query = useUpcomingDepartures();
  return (
    <DashboardPanel
      title="Upcoming departures"
      seeAll={PATHS.BOOKINGS}
      query={query}
      items={query.data?.data}
      emptyMessage="Nothing coming up. Add departures to a package in its Departures tab."
    >
      {(departure) => (
        <DashboardRow
          key={`${departure.packageId ?? departure.packageName} ${departure.startDate} ${departure.spotsLeft === null}`}
          to={bookingsOf(departure)}
          title={departure.packageName}
          detail={`${formatDay(departure.startDate)} · ${placesLeft(departure)}`}
        >
          <span className={departure.confirmed ? "block text-gray-900" : "block"}>
            {departure.confirmed ? `${departure.confirmed} confirmed` : "Nobody confirmed yet"}
          </span>
          {departure.waiting > 0 && <span className="block font-medium text-primary">{departure.waiting} waiting for you</span>}
        </DashboardRow>
      )}
    </DashboardPanel>
  );
}
