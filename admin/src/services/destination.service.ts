import { createResourceService } from "@/lib/resource";
import type { Destination, DestinationFormValues } from "@/types/destination";

export const destinationService = createResourceService<Destination, DestinationFormValues>("/destinations");
