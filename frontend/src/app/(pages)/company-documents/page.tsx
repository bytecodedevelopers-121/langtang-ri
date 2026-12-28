import type { Metadata } from "next";
import { DocumentGrid } from "@/components/company-documents/DocumentGrid";
import { PageHero } from "@/components/sections/PageHero";
import { Container } from "@/components/ui/Container";
import { routes } from "@/config/routes";
import { getCompanyDocuments } from "@/features/company-documents/api/get-company-documents";

export const metadata: Metadata = {
  title: "Certificates & Documents",
  description: "The registrations, licences and memberships behind Langtang Ri Trekking & Expedition. Open any document to see it in full.",
};

export default async function CompanyDocumentsPage() {
  const documents = await getCompanyDocuments();

  return (
    <>
      <PageHero
        title="Certificates & Documents"
        description="The registrations, licences and memberships behind every trip we run."
        image="/images/company-documents/documents-hero.webp"
        path={routes.companyDocuments}
      />
      <section aria-label="Documents" className="py-16 lg:py-24">
        <Container>
          {documents.length > 0 ? (
            <DocumentGrid documents={documents} />
          ) : (
            <p className="text-center text-lg text-body">Our documents will be published here soon. Contact us if you need to see one now.</p>
          )}
        </Container>
      </section>
    </>
  );
}
