import { createResourceService } from "@/lib/resource";
import type { CompanyDocument, CompanyDocumentFormValues } from "@/types/company-document";

export const companyDocumentService = createResourceService<CompanyDocument, CompanyDocumentFormValues>("/company-documents");
