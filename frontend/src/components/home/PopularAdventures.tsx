import { Container } from "@/components/ui/Container";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { getAdventures } from "@/features/adventures/api/get-adventures";
import { AdventureCarousel } from "./AdventureCarousel";

export async function PopularAdventures() {
  const adventures = await getAdventures();
  if (adventures.length === 0) return null;

  return (
    <section id="adventures" className="overflow-hidden py-10">
      <Container>
        <SectionHeading title="Popular Adventures">
          On foot, by bike, on safari or from the air: choose how you want to see the Himalayas, and Langtang Ri will plan the rest around you.
        </SectionHeading>
      </Container>
      <AdventureCarousel adventures={adventures} />
    </section>
  );
}
