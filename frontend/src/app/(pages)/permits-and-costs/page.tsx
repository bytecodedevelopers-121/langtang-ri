import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { HeritageSection, ParksSection, PeaksSection, RestrictedSection, TipsSection } from "@/components/permits/PermitSections";
import { PageHero } from "@/components/sections/PageHero";
import { PageSections, type SectionViews } from "@/components/site-page/PageSections";
import { routes } from "@/config/routes";
import { getApprovedPage } from "@/features/site-pages/api/get-page-content";
import type { PermitsSections } from "@/features/site-pages/types/permits.types";

// Rebuilt at most every 5 minutes, and at once when content changes in the admin (api/revalidate).
export const revalidate = 300;

export async function generateMetadata(): Promise<Metadata> {
  return (await getApprovedPage("permits-and-costs"))?.content.seo ?? {};
}

const views: SectionViews<PermitsSections> = {
  hero: ({ heading, intro, image }) => <PageHero title={heading} description={intro} image={image} path={routes.permits} />,
  parks: (props) => <ParksSection {...props} />,
  peaks: (props) => <PeaksSection {...props} />,
  restricted: (props) => <RestrictedSection {...props} />,
  heritage: (props) => <HeritageSection {...props} />,
  tips: (props) => <TipsSection {...props} />,
};

export default async function PermitsPage() {
  const page = (await getApprovedPage("permits-and-costs")) ?? notFound();
  return <div className="pb-10"><PageSections page={page} views={views} /></div>;
}
