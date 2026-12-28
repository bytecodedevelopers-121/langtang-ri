import { CompanyDocumentForm } from "@/components/company-document/CompanyDocumentForm";
import { EditScreen } from "@/components/resource/EditScreen";
import { PATHS } from "@/constants/PATHS";
import { WEBSITE } from "@/constants/WEBSITE";
import { companyDocumentHooks } from "@/hooks/queries/useCompanyDocuments";

export default function CompanyDocumentDetailPage() {
  return (
    <EditScreen
      hooks={companyDocumentHooks}
      one="document"
      listPath={PATHS.COMPANY_DOCUMENTS}
      title={({ title }) => title}
      websiteUrl={({ isActive, type }) => (isActive ? WEBSITE.companyDocuments(type) : undefined)}
    >
      {(item, form) => <CompanyDocumentForm defaultValues={item} {...form} />}
    </EditScreen>
  );
}
