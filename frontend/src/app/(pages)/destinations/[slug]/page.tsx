import type { Metadata } from "next";
import { PackageListing } from "@/components/packages/PackageListing";
import { PageHero } from "@/components/sections/PageHero";
import { destinationText } from "@/config/page-seo";
import { routes } from "@/config/routes";
import { getAdventures } from "@/features/adventures/api/get-adventures";
import { getDestinations } from "@/features/destinations/api/get-destinations";
import { getPackages } from "@/features/packages/api/get-packages";
import { pageMetadata } from "@/lib/seo/page-metadata";
import { redirectOrNotFound } from "@/lib/seo/redirect-or-not-found";

interface DestinationPageProps {
  params: Promise<{ slug: string }>;
}

async function findDestination({ params }: DestinationPageProps) {
  const { slug } = await params;
  return (await getDestinations()).find((destination) => destination.slug === slug) ?? redirectOrNotFound(routes.destination(slug));
}

export async function generateStaticParams() {
  return (await getDestinations()).map(({ slug }) => ({ slug }));
}

export async function generateMetadata(props: DestinationPageProps): Promise<Metadata> {
  const { slug, name } = await findDestination(props);
  return pageMetadata(routes.destination(slug), destinationText(name));
}

export default async function DestinationPage(props: DestinationPageProps) {
  const { slug, name, tagline } = await findDestination(props);
  const [packages, activities] = await Promise.all([getPackages(), getAdventures()]);

  return (
    <>
      {/* Destination photos are portraits, too narrow for a banner. */}
      <PageHero
        title={name}
        description={tagline || `Guided trips in ${name}, planned around you.`}
        image="/images/home/hero-himalaya.webp"
        path={routes.destination(slug)}
        parent={{ label: "Destinations", path: routes.destinations }}
      />
      <PackageListing
        packages={packages.filter((item) => item.destination.slug === slug)}
        activities={activities.map(({ slug: value, name: label }) => ({ value, label }))}
      />
    </>
  );
}
