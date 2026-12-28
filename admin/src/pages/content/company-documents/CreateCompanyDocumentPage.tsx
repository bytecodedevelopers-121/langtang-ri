import { useSearchParams } from "react-router-dom";
import { CompanyDocumentForm } from "@/components/company-document/CompanyDocumentForm";
import { CreateScreen } from "@/components/resource/CreateScreen";
import { PATHS } from "@/constants/PATHS";
import { companyDocumentHooks } from "@/hooks/queries/useCompanyDocuments";
import { parseCompanyDocumentType } from "@/types/company-document";

export default function CreateCompanyDocumentPage() {
  const type = parseCompanyDocumentType(useSearchParams()[0].get("type"));
  return (
    <CreateScreen
      hooks={companyDocumentHooks}
      title="Add Document or Award"
      listPath={PATHS.COMPANY_DOCUMENTS_OF(type)}
      next={(created) => PATHS.COMPANY_DOCUMENTS_OF(created.type)}
    >
      {(form) => <CompanyDocumentForm defaultType={type} {...form} />}
    </CreateScreen>
  );
}
