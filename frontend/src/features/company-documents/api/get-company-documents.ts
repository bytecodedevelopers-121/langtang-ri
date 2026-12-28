import "server-only";
import { apiGetOr } from "@/lib/api/api-client";
import { sampleContent } from "@/lib/sample-content";
import type { Paginated } from "@/types/api.types";
import { sampleAwards, sampleDocuments } from "../data/sample-documents";
import type { CompanyDocument } from "../types/company-document.types";

/** What is switched on in the admin, in the chosen order. Shows samples until the first one is added. */
async function getPublished(type: "DOCUMENT" | "AWARD", samples: CompanyDocument[]): Promise<CompanyDocument[]> {
  const path = `/company-documents?type=${type}&perPage=100`;
  const page = await apiGetOr<Paginated<CompanyDocument> | null>(path, { tags: ["company-documents"] }, null);
  return page && page.items.length > 0 ? page.items : sampleContent(samples);
}

export const getCompanyDocuments = () => getPublished("DOCUMENT", sampleDocuments);
export const getAwards = () => getPublished("AWARD", sampleAwards);
