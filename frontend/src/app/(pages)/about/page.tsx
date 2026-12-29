import type { Metadata } from "next";
import { CompanyTimeline } from "@/components/about/CompanyTimeline";
import { GatheringMoments } from "@/components/about/GatheringMoments";
import { MissionVisionValues } from "@/components/about/MissionVisionValues";
import { OurStory } from "@/components/about/OurStory";
import { PageHero } from "@/components/sections/PageHero";
import { PageSections, type SectionViews } from "@/components/site-page/PageSections";
import { routes } from "@/config/routes";
import { getSitePage } from "@/features/site-pages/api/get-page-content";
import { sampleMilestones } from "@/features/site-pages/data/sample-milestones";
import type { AboutSections } from "@/features/site-pages/types/about.types";
import { sampleContent } from "@/lib/sample-content";

// Rebuilt at most every 5 minutes, and at once when content changes in the admin (api/revalidate).
export const revalidate = 300;

export async function generateMetadata(): Promise<Metadata> {
  return (await getSitePage("about")).content.seo;
}

const views: SectionViews<AboutSections> = {
  hero: ({ heading, intro, image }) => <PageHero title={heading} description={intro} image={image} path={routes.about} />,
  story: (props) => <OurStory {...props} />,
  principles: (props) => <MissionVisionValues {...props} />,
  // A preview shows exactly what is in the admin.
  timeline: ({ items, ...props }, isPreview) => <CompanyTimeline {...props} items={items.length > 0 || isPreview ? items : sampleContent(sampleMilestones)} />,
  moments: (props) => <GatheringMoments {...props} />,
};

export default async function AboutPage() {
  return <PageSections page={await getSitePage("about")} views={views} />;
}
