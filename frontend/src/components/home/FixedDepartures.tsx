import { Container } from "@/components/ui/Container";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { getDepartures } from "@/features/departures/api/get-departures";
import { DeparturesTable } from "./DeparturesTable";

export async function FixedDepartures() {
  const departures = await getDepartures();
  if (departures.length === 0) return null;

  return (
    <section id="departures" className="py-10">
      <Container>
        <SectionHeading title="Fixed Departures" />
        <DeparturesTable departures={departures} />
      </Container>
    </section>
  );
}
