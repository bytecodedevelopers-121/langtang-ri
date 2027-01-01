import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PageHero } from "@/components/sections/PageHero";
import { PageSections, type SectionViews } from "@/components/site-page/PageSections";
import { Container } from "@/components/ui/Container";
import { VehicleSection } from "@/components/vehicles/VehicleSection";
import { routes } from "@/config/routes";
import { getApprovedPage } from "@/features/site-pages/api/get-page-content";
import type { VehiclesSections } from "@/features/site-pages/types/vehicles.types";

// Rebuilt at most every 5 minutes, and at once when content changes in the admin (api/revalidate).
export const revalidate = 300;

export async function generateMetadata(): Promise<Metadata> {
  return (await getApprovedPage("exclusive-vehicles"))?.content.seo ?? {};
}

const views: SectionViews<VehiclesSections> = {
  hero: ({ heading, intro, image }) => <PageHero title={heading} breadcrumb="Exclusive Vehicles" description={intro} image={image} path={routes.exclusiveVehicles} />,
  fleet: ({ items }) => (
    <Container className="pt-10 pb-24">
      <div className="mx-auto max-w-[977px] space-y-20">
        {items.map((vehicle, index) => <VehicleSection key={index} id={`vehicle-${index + 1}`} vehicle={vehicle} />)}
      </div>
    </Container>
  ),
};

export default async function ExclusiveVehiclesPage() {
  const page = (await getApprovedPage("exclusive-vehicles")) ?? notFound();
  return <PageSections page={page} views={views} />;
}
