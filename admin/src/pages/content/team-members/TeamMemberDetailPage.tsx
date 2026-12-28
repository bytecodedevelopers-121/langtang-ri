import { TeamMemberForm } from "@/components/team-member/TeamMemberForm";
import { EditScreen } from "@/components/resource/EditScreen";
import { PATHS } from "@/constants/PATHS";
import { WEBSITE } from "@/constants/WEBSITE";
import { teamMemberHooks } from "@/hooks/queries/useTeamMembers";

export default function TeamMemberDetailPage() {
  return (
    <EditScreen
      hooks={teamMemberHooks}
      one="team member"
      listPath={PATHS.TEAM_MEMBERS}
      title={({ name }) => name}
      websiteUrl={({ isActive }) => (isActive ? WEBSITE.team() : undefined)}
    >
      {(item, form) => <TeamMemberForm defaultValues={item} {...form} />}
    </EditScreen>
  );
}
