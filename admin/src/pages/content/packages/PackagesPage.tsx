import { ListScreen } from "@/components/resource/ListScreen";
import { PATHS } from "@/constants/PATHS";
import { WEBSITE } from "@/constants/WEBSITE";
import { activityHooks } from "@/hooks/queries/useActivities";
import { destinationHooks } from "@/hooks/queries/useDestinations";
import { packageHooks } from "@/hooks/queries/usePackages";
import { formatMoney } from "@/lib/money";
import { mapRegions } from "@/lib/nepalMap/map-regions";

const toOptions = (items?: { id: string; name: string }[]) => (items ?? []).map(({ id, name }) => ({ value: id, label: name }));

export default function PackagesPage() {
  const destinations = destinationHooks.useList({ perPage: 100 }).data?.data.items;
  const activities = activityHooks.useList({ perPage: 100 }).data?.data.items;
  return (
    <ListScreen
      hooks={packageHooks}
      title="Packages"
      one="package"
      subject="package"
      label={({ name }) => name}
      columns={[
        { key: "destination", header: "Destination", render: ({ destination }) => destination.name },
        { key: "activity", header: "Activity", render: ({ activity }) => activity.name },
        { key: "mapLocation", header: "On the map", render: ({ mapLocation }) => mapRegions.find(({ slug }) => slug === mapLocation?.region)?.name ?? "—" },
        { key: "durationDays", header: "Days", render: ({ durationDays }) => durationDays },
        { key: "price", header: "Price", render: ({ price }) => formatMoney(price) },
        { key: "isFeatured", header: "Featured", render: ({ isFeatured }) => (isFeatured ? "Yes" : "—") },
      ]}
      filters={[
        { name: "destinationId", label: "Destination", all: "All destinations", options: toOptions(destinations) },
        { name: "activityId", label: "Activity", all: "All activities", options: toOptions(activities) },
      ]}
      createPath={PATHS.PACKAGE_CREATE}
      editPath={PATHS.PACKAGE_DETAIL}
      websiteUrl={({ slug }) => WEBSITE.package(slug)}
      deleteWarning="Its itinerary, route map and departures go with it, for good. Bookings and testimonials are kept. To hide it for a while, switch it off instead."
      canReorder
    />
  );
}
