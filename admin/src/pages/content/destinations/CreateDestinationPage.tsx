import { DestinationForm } from "@/components/destination/DestinationForm";
import { CreateScreen } from "@/components/resource/CreateScreen";
import { PATHS } from "@/constants/PATHS";
import { destinationHooks } from "@/hooks/queries/useDestinations";

export default function CreateDestinationPage() {
  return (
    <CreateScreen hooks={destinationHooks} title="Add Destination" listPath={PATHS.DESTINATIONS}>
      {(form) => <DestinationForm {...form} />}
    </CreateScreen>
  );
}
