import type { Metadata } from "next";
import { DestinationCard } from "@/components/destinations/DestinationCard";
import { PageHero } from "@/components/sections/PageHero";
import { Container } from "@/components/ui/Container";
import { routes } from "@/config/routes";
import { getDestinations } from "@/features/destinations/api/get-destinations";
import { getPackages } from "@/features/packages/api/get-packages";

export const metadata: Metadata = {
  title: "Destinations",
  description: "Choose where to go next: guided treks, tours and expeditions across the Himalayas with Langtang Ri Trekking & Expedition.",
};

export default async function DestinationsPage() {
  const [destinations, packages] = await Promise.all([getDestinations(), getPackages()]);

  return (
    <>
      {/* The design's banner has no photo yet, so this borrows one from the home page. */}
      <PageHero
        title="Destinations"
        description="Pick a country and start planning your journey through the Himalayas."
        image="/images/home/hero-himalaya.webp"
        path={routes.destinations}
      />
      <section aria-label="All destinations" className="py-16 lg:py-20">
        <Container>
          {destinations.length > 0 ? (
            <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {destinations.map((destination) => (
                <DestinationCard
                  key={destination.slug}
                  destination={destination}
                  packageCount={packages.filter((item) => item.destination.slug === destination.slug).length}
                />
              ))}
            </ul>
          ) : (
            <p className="text-center text-lg text-body">Our destinations will be published here soon.</p>
          )}
        </Container>
      </section>
    </>
  );
}
