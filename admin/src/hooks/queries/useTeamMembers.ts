import { createResourceHooks } from "@/lib/resource";
import { teamMemberService } from "@/services/team-member.service";

export const teamMemberHooks = createResourceHooks("team-members", "Team member", teamMemberService);
