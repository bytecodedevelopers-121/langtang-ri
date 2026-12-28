import { TeamMemberForm } from "@/components/team-member/TeamMemberForm";
import { CreateScreen } from "@/components/resource/CreateScreen";
import { PATHS } from "@/constants/PATHS";
import { teamMemberHooks } from "@/hooks/queries/useTeamMembers";

export default function CreateTeamMemberPage() {
  return (
    <CreateScreen hooks={teamMemberHooks} title="Add Team Member" listPath={PATHS.TEAM_MEMBERS}>
      {(form) => <TeamMemberForm {...form} />}
    </CreateScreen>
  );
}
