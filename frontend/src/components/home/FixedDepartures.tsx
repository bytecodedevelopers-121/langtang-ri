import { Container } from "@/components/ui/Container";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { getDepartures } from "@/features/departures/api/get-departures";
import type { HomeSections } from "@/features/site-pages/types/home.types";
import { DeparturesTable } from "./DeparturesTable";

export async function FixedDepartures({ heading }: HomeSections["departures"]) {
  const departures = await getDepartures();
  if (departures.length === 0) return null;

  return (
    <section id="departures" className="py-10">
      <Container>
        <SectionHeading title={heading} />
        <DeparturesTable departures={departures} />
      </Container>
    </section>
  );
}
