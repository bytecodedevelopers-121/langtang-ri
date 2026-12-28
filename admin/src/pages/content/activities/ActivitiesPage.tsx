import { ListScreen } from "@/components/resource/ListScreen";
import { PATHS } from "@/constants/PATHS";
import { WEBSITE } from "@/constants/WEBSITE";
import { activityHooks } from "@/hooks/queries/useActivities";

export default function ActivitiesPage() {
  return (
    <ListScreen
      hooks={activityHooks}
      title="Activities"
      one="activity"
      subject="activity"
      label={({ name }) => name}
      columns={[]}
      createPath={PATHS.ACTIVITY_CREATE}
      editPath={PATHS.ACTIVITY_DETAIL}
      websiteUrl={({ slug }) => WEBSITE.activity(slug)}
      deleteWarning="It will be removed from the website for good. To hide it for a while, switch it off instead."
      canReorder
    />
  );
}
