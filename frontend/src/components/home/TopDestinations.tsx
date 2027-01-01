import { Container } from "@/components/ui/Container";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { getDestinations } from "@/features/destinations/api/get-destinations";
import type { HomeSections } from "@/features/site-pages/types/home.types";
import { DestinationCarousel } from "./DestinationCarousel";

export async function TopDestinations({ heading, intro }: HomeSections["destinations"]) {
  const destinations = await getDestinations();
  if (destinations.length === 0) return null;

  return (
    <section id="destinations" className="overflow-hidden py-10">
      <Container>
        <SectionHeading title={heading}>{intro}</SectionHeading>
      </Container>
      <DestinationCarousel destinations={destinations} />
    </section>
  );
}
