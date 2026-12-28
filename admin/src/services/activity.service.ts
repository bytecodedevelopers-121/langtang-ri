import { createResourceService } from "@/lib/resource";
import type { Activity, ActivityFormValues } from "@/types/activity";

export const activityService = createResourceService<Activity, ActivityFormValues>("/activities");
