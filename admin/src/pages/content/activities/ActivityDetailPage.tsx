import { ActivityForm } from "@/components/activity/ActivityForm";
import { EditScreen } from "@/components/resource/EditScreen";
import { PATHS } from "@/constants/PATHS";
import { WEBSITE } from "@/constants/WEBSITE";
import { activityHooks } from "@/hooks/queries/useActivities";

export default function ActivityDetailPage() {
  return (
    <EditScreen
      hooks={activityHooks}
      one="activity"
      listPath={PATHS.ACTIVITIES}
      title={({ name }) => name}
      websiteUrl={({ isActive, slug }) => (isActive ? WEBSITE.activity(slug) : undefined)}
    >
      {(item, form) => <ActivityForm defaultValues={item} {...form} />}
    </EditScreen>
  );
}
