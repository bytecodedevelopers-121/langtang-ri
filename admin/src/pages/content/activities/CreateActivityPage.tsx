import { ActivityForm } from "@/components/activity/ActivityForm";
import { CreateScreen } from "@/components/resource/CreateScreen";
import { PATHS } from "@/constants/PATHS";
import { activityHooks } from "@/hooks/queries/useActivities";

export default function CreateActivityPage() {
  return (
    <CreateScreen hooks={activityHooks} title="Add Activity" listPath={PATHS.ACTIVITIES}>
      {(form) => <ActivityForm {...form} />}
    </CreateScreen>
  );
}
