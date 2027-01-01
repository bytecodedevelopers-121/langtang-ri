import type { Metadata } from "next";
import { DirectorProfile } from "@/components/managing-director/DirectorProfile";
import { PageHero } from "@/components/sections/PageHero";
import { PageSections, type SectionViews } from "@/components/site-page/PageSections";
import { routes } from "@/config/routes";
import { getSitePage } from "@/features/site-pages/api/get-page-content";
import type { ManagingDirectorSections } from "@/features/site-pages/types/managing-director.types";

// Rebuilt at most every 5 minutes, and at once when content changes in the admin (api/revalidate).
export const revalidate = 300;

export async function generateMetadata(): Promise<Metadata> {
  return (await getSitePage("managing-director")).content.seo;
}

const views: SectionViews<ManagingDirectorSections> = {
  hero: ({ heading, intro, image }) => <PageHero title={heading} description={intro} image={image} path={routes.managingDirector} />,
  profile: (props) => <DirectorProfile {...props} />,
};

export default async function ManagingDirectorPage() {
  return <PageSections page={await getSitePage("managing-director")} views={views} />;
}
