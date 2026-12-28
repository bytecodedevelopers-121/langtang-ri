import { NewBookings } from "@/components/dashboard/NewBookings";
import { QuickAdd } from "@/components/dashboard/QuickAdd";
import { UnreadMessages } from "@/components/dashboard/UnreadMessages";
import { UpcomingDepartures } from "@/components/dashboard/UpcomingDepartures";
import { WebsiteVisits } from "@/components/dashboard/WebsiteVisits";
import { PageHeader } from "@/components/layout/PageHeader";
import { usePageTitle } from "@/hooks/usePageTitle";
import { usePermission } from "@/hooks/usePermission";

/** What needs attention first, then the website's numbers. Everyone sees only the parts they may open. */
export default function DashboardPage() {
  const seesBookings = usePermission("read:booking");
  const seesMessages = usePermission("read:contact");
  const seesVisits = usePermission("read:analytics");
  usePageTitle("Dashboard");

  return (
    <div className="space-y-6">
      <PageHeader title="Dashboard" />
      <QuickAdd />
      {(seesBookings || seesMessages) && (
        <div className="grid items-start gap-6 xl:grid-cols-2">
          {seesBookings && <NewBookings />}
          {seesMessages && <UnreadMessages />}
          {seesBookings && <UpcomingDepartures />}
        </div>
      )}
      {seesVisits && <WebsiteVisits />}
    </div>
  );
}
