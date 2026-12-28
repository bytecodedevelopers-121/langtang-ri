import { DestinationForm } from "@/components/destination/DestinationForm";
import { EditScreen } from "@/components/resource/EditScreen";
import { PATHS } from "@/constants/PATHS";
import { WEBSITE } from "@/constants/WEBSITE";
import { destinationHooks } from "@/hooks/queries/useDestinations";

export default function DestinationDetailPage() {
  return (
    <EditScreen
      hooks={destinationHooks}
      one="destination"
      listPath={PATHS.DESTINATIONS}
      title={({ name }) => name}
      websiteUrl={({ isActive, slug }) => (isActive ? WEBSITE.destination(slug) : undefined)}
    >
      {(item, form) => <DestinationForm defaultValues={item} {...form} />}
    </EditScreen>
  );
}
