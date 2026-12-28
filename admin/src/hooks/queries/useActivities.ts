import { createResourceHooks } from "@/lib/resource";
import { activityService } from "@/services/activity.service";

export const activityHooks = createResourceHooks("activities", "Activity", activityService);
