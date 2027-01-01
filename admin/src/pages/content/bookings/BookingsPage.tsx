import { useIsFetching, useQueryClient } from "@tanstack/react-query";
import { BookingList } from "@/components/booking/BookingList";
import { PageCard } from "@/components/layout/PageCard";
import { PageHeader } from "@/components/layout/PageHeader";
import { RefreshButton } from "@/components/ui/RefreshButton";
import { usePageTitle } from "@/hooks/usePageTitle";
import { queryKeys } from "@/lib/queryKeys";

export default function BookingsPage() {
  usePageTitle("Bookings");
  const queryClient = useQueryClient();
  const isFetching = useIsFetching({ queryKey: queryKeys.bookings.all }) > 0;

  return (
    <div className="space-y-6">
      <PageHeader title="Bookings" action={<RefreshButton isFetching={isFetching} onRefresh={() => queryClient.invalidateQueries({ queryKey: queryKeys.bookings.all })} />} />
      <PageCard padding="sm"><BookingList /></PageCard>
    </div>
  );
}
