import "server-only";
import { apiGetOr } from "@/lib/api/api-client";
import { sampleContent } from "@/lib/sample-content";
import type { Paginated } from "@/types/api.types";
import { sampleTeam } from "../data/sample-team";
import type { TeamMember } from "../types/team-member.types";

/** The members switched on in the admin, in their chosen order. Shows samples until the first one is added. */
export async function getTeam(): Promise<TeamMember[]> {
  const page = await apiGetOr<Paginated<TeamMember> | null>("/team-members?perPage=100", { tags: ["team-members"] }, null);
  return page && page.items.length > 0 ? page.items : sampleContent(sampleTeam);
}
