import type { Metadata } from "next";
import { DocumentGrid } from "@/components/company-documents/DocumentGrid";
import { PageHero } from "@/components/sections/PageHero";
import { Container } from "@/components/ui/Container";
import { routes } from "@/config/routes";
import { getAwards } from "@/features/company-documents/api/get-company-documents";

export const metadata: Metadata = {
  title: "Awards",
  description: "Awards and letters of appreciation received by Langtang Ri Trekking & Expedition. Open any award to see it in full.",
};

export default async function AwardsPage() {
  const awards = await getAwards();

  return (
    <>
      {/* The design's banner has no photo yet, so this borrows one from the home page. */}
      <PageHero
        title="Awards"
        description="Awards and letters of appreciation our team has received."
        image="/images/home/trek-ridge-walk.webp"
        path={routes.awards}
      />
      <section aria-label="Awards" className="py-16 lg:py-24">
        <Container>
          {awards.length > 0 ? (
            <DocumentGrid documents={awards} variant="award" />
          ) : (
            <p className="text-center text-lg text-body">Our awards will be published here soon.</p>
          )}
        </Container>
      </section>
    </>
  );
}
