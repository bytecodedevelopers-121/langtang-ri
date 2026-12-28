import { ListScreen } from "@/components/resource/ListScreen";
import { PATHS } from "@/constants/PATHS";
import { WEBSITE } from "@/constants/WEBSITE";
import { teamMemberHooks } from "@/hooks/queries/useTeamMembers";

export default function TeamMembersPage() {
  return (
    <ListScreen
      hooks={teamMemberHooks}
      title="Team"
      one="team member"
      subject="team"
      label={({ name }) => name}
      columns={[{ key: "position", header: "Position", render: ({ position }) => position }]}
      createPath={PATHS.TEAM_MEMBER_CREATE}
      editPath={PATHS.TEAM_MEMBER_DETAIL}
      websiteUrl={() => WEBSITE.team()}
      deleteWarning="They will disappear from the website. The photo stays in the Media Library."
      canReorder
    />
  );
}
