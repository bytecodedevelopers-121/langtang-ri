import { useSearchParams } from "react-router-dom";
import { Tabs } from "@/components/layout/Tabs";
import { ListScreen } from "@/components/resource/ListScreen";
import { PATHS } from "@/constants/PATHS";
import { WEBSITE } from "@/constants/WEBSITE";
import { companyDocumentHooks } from "@/hooks/queries/useCompanyDocuments";
import { COMPANY_DOCUMENT_TYPES, parseCompanyDocumentType } from "@/types/company-document";

export default function CompanyDocumentsPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const type = parseCompanyDocumentType(searchParams.get("type"));
  return (
    <ListScreen
      // The two tabs are separate lists.
      key={type}
      hooks={companyDocumentHooks}
      title="Documents & Awards"
      one={type === "AWARD" ? "award" : "document"}
      subject="document"
      label={({ title }) => title}
      columns={[]}
      params={{ type }}
      tabs={<Tabs tabs={COMPANY_DOCUMENT_TYPES} value={type} onChange={(value) => setSearchParams({ type: value }, { replace: true })} />}
      createPath={`${PATHS.COMPANY_DOCUMENT_CREATE}?type=${type}`}
      editPath={PATHS.COMPANY_DOCUMENT_DETAIL}
      websiteUrl={() => WEBSITE.companyDocuments(type)}
      deleteWarning="It will disappear from the website. The image stays in the Media Library."
      canReorder
    />
  );
}
