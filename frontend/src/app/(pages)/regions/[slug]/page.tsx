import type { Metadata } from "next";
import { PackageListing } from "@/components/packages/PackageListing";
import { PageHero } from "@/components/sections/PageHero";
import { regionIntro, regionText } from "@/config/page-seo";
import { routes } from "@/config/routes";
import { getRegions, getRegionsWithPackages } from "@/features/regions/api/get-regions";
import { pageMetadata } from "@/lib/seo/page-metadata";
import { redirectOrNotFound } from "@/lib/seo/redirect-or-not-found";

type RegionPageProps = PageProps<"/regions/[slug]">;

async function findRegion({ params }: RegionPageProps) {
  const { slug } = await params;
  return (await getRegions()).find((region) => region.slug === slug) ?? redirectOrNotFound(routes.region(slug));
}

export async function generateStaticParams() {
  return (await getRegionsWithPackages()).map(({ slug }) => ({ slug }));
}

export async function generateMetadata(props: RegionPageProps): Promise<Metadata> {
  const { slug, name, packages } = await findRegion(props);
  return {
    ...(await pageMetadata(routes.region(slug), regionText(slug, name))),
    // Nothing to read yet, so search engines shouldn't list it.
    ...(packages.length === 0 && { robots: { index: false } }),
  };
}

export default async function RegionPage(props: RegionPageProps) {
  const { slug, name, packages } = await findRegion(props);
  const activities = new Map(packages.map(({ activity }) => [activity.slug, activity.name]));

  return (
    <>
      <PageHero
        title={`${name} Region`}
        description={regionIntro(slug, name)}
        image="/images/home/hero-himalaya.webp"
        path={routes.region(slug)}
        parent={{ label: "Regions", path: routes.regions }}
      />
      <PackageListing packages={packages} activities={[...activities].map(([value, label]) => ({ value, label }))} />
    </>
  );
}
