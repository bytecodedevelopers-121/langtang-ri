import type { Metadata } from "next";
import { PackageListing } from "@/components/packages/PackageListing";
import { PageHero } from "@/components/sections/PageHero";
import { routes } from "@/config/routes";
import { getAdventures } from "@/features/adventures/api/get-adventures";
import { getDestinations } from "@/features/destinations/api/get-destinations";
import { getPackages } from "@/features/packages/api/get-packages";

export const metadata: Metadata = {
  title: "Packages",
  description: "Compare guided treks, hikes, tours and safaris by destination, price and length with Langtang Ri Trekking & Expedition.",
};

export default async function PackagesPage() {
  const [packages, destinations, activities] = await Promise.all([getPackages(), getDestinations(), getAdventures()]);

  return (
    <>
      {/* The design's banner has no photo yet, so this borrows one from the home page. */}
      <PageHero
        title="Packages"
        description="Find the trip that fits your time, budget and sense of adventure."
        image="/images/home/hero-himalaya.webp"
        path={routes.packages}
      />
      <PackageListing
        packages={packages}
        destinations={destinations.map(({ slug, name }) => ({ value: slug, label: name }))}
        activities={activities.map(({ slug, name }) => ({ value: slug, label: name }))}
      />
    </>
  );
}
