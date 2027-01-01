import { Container } from "@/components/ui/Container";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { getAdventures } from "@/features/adventures/api/get-adventures";
import type { HomeSections } from "@/features/site-pages/types/home.types";
import { AdventureCarousel } from "./AdventureCarousel";

export async function PopularAdventures({ heading, intro }: HomeSections["adventures"]) {
  const adventures = await getAdventures();
  if (adventures.length === 0) return null;

  return (
    <section id="adventures" className="overflow-hidden py-10">
      <Container>
        <SectionHeading title={heading}>{intro}</SectionHeading>
      </Container>
      <AdventureCarousel adventures={adventures} />
    </section>
  );
}
