import { createResourceService } from "@/lib/resource";
import type { TeamMember, TeamMemberFormValues } from "@/types/team-member";

export const teamMemberService = createResourceService<TeamMember, TeamMemberFormValues>("/team-members");
