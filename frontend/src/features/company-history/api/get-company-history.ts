import "server-only";
import { sampleContent } from "@/lib/sample-content";
import { sampleMilestones } from "../data/sample-milestones";
import type { Milestone } from "../types/milestone.types";

/** Once the real milestones are known, return them here without `sampleContent`. */
export async function getCompanyHistory(): Promise<Milestone[]> {
  return sampleContent(sampleMilestones);
}
