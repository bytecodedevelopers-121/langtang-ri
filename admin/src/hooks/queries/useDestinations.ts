import { createResourceHooks } from "@/lib/resource";
import { destinationService } from "@/services/destination.service";

export const destinationHooks = createResourceHooks("destinations", "Destination", destinationService);
