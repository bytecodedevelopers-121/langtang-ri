import { ListScreen } from "@/components/resource/ListScreen";
import { PATHS } from "@/constants/PATHS";
import { WEBSITE } from "@/constants/WEBSITE";
import { destinationHooks } from "@/hooks/queries/useDestinations";

export default function DestinationsPage() {
  return (
    <ListScreen
      hooks={destinationHooks}
      title="Destinations"
      one="destination"
      subject="destination"
      label={({ name }) => name}
      columns={[{ key: "tagline", header: "Tagline", render: ({ tagline }) => tagline ?? "—" }]}
      createPath={PATHS.DESTINATION_CREATE}
      editPath={PATHS.DESTINATION_DETAIL}
      websiteUrl={({ slug }) => WEBSITE.destination(slug)}
      deleteWarning="It will be removed from the website for good. To hide it for a while, switch it off instead."
      canReorder
    />
  );
}
