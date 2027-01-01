import { DestinationCard } from "@/components/destinations/DestinationCard";
import { PageHero } from "@/components/sections/PageHero";
import { Container } from "@/components/ui/Container";
import { regionIntro } from "@/config/page-seo";
import { routes } from "@/config/routes";
import { getRegionsWithPackages } from "@/features/regions/api/get-regions";
import { fixedPageMetadata } from "@/lib/seo/page-metadata";

export const generateMetadata = () => fixedPageMetadata("/regions");

export default async function RegionsPage() {
  const regions = await getRegionsWithPackages();

  return (
    <>
      <PageHero
        title="Trekking Regions"
        breadcrumb="Regions"
        description="From the valleys near Kathmandu to the high desert of the north: pick a region of Nepal."
        image="/images/home/hero-himalaya.webp"
        path={routes.regions}
      />
      <section aria-label="All regions" className="py-16 lg:py-20">
        <Container>
          {regions.length > 0 ? (
            <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {regions.map(({ slug, name, packages }) => (
                <DestinationCard
                  key={slug}
                  destination={{ slug, name, tagline: regionIntro(slug, name), image: packages.find(({ image }) => image)?.image ?? null }}
                  href={routes.region(slug)}
                  packageCount={packages.length}
                />
              ))}
            </ul>
          ) : (
            <p className="text-center text-lg text-body">Our regions will be published here soon.</p>
          )}
        </Container>
      </section>
    </>
  );
}
