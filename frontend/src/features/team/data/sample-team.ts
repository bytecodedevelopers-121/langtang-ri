import type { TeamMember } from "../types/team-member.types";

/** Invented people. Real team members are added in the admin. */
export const sampleTeam: TeamMember[] = ["Managing Director", "Sales Manager", "Mountain Guide", "Trekking Guide"].map((position, index) => ({
  id: `sample-${index + 1}`,
  name: `Sample Member ${index + 1}`,
  position,
  bio: "A short introduction appears here: background, years of experience, languages spoken and favourite trekking regions.",
  photoUrl: null,
}));
