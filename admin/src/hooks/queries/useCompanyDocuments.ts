import { createResourceHooks } from "@/lib/resource";
import { companyDocumentService } from "@/services/company-document.service";

export const companyDocumentHooks = createResourceHooks("company-documents", "Document", companyDocumentService);
