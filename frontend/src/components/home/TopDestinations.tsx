import { Container } from "@/components/ui/Container";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { getDestinations } from "@/features/destinations/api/get-destinations";
import { DestinationCarousel } from "./DestinationCarousel";

export async function TopDestinations() {
  const destinations = await getDestinations();
  if (destinations.length === 0) return null;

  return (
    <section id="destinations" className="overflow-hidden py-10">
      <Container>
        <SectionHeading title="Top Destinations">
          From the majestic Himalayas and serene mountain villages to vibrant cities and sacred heritage sites, Langtang Ri is your gateway to an unforgettable journey with purpose.
        </SectionHeading>
      </Container>
      <DestinationCarousel destinations={destinations} />
    </section>
  );
}
