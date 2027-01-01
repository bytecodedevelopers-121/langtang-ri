import type { Metadata } from "next";
import { AboutIntro } from "@/components/home/AboutIntro";
import { Associations } from "@/components/home/Associations";
import { Benefits } from "@/components/home/Benefits";
import { FaqSection } from "@/components/home/FaqSection";
import { FinalCta } from "@/components/home/FinalCta";
import { FixedDepartures } from "@/components/home/FixedDepartures";
import { Hero } from "@/components/home/Hero";
import { LatestBlogs } from "@/components/home/LatestBlogs";
import { PopularAdventures } from "@/components/home/PopularAdventures";
import { SeasonalPicks } from "@/components/home/SeasonalPicks";
import { Testimonials } from "@/components/home/Testimonials";
import { TopDestinations } from "@/components/home/TopDestinations";
import { TrekAlbums } from "@/components/home/TrekAlbums";
import { WeatherUpdates } from "@/components/home/WeatherUpdates";
import { PageSections, type SectionViews } from "@/components/site-page/PageSections";
import { getSitePage } from "@/features/site-pages/api/get-page-content";
import type { HomeSections } from "@/features/site-pages/types/home.types";

// Rebuilt at most every 5 minutes, and at once when content changes in the admin (api/revalidate).
export const revalidate = 300;

export async function generateMetadata(): Promise<Metadata> {
  const { title, description } = (await getSitePage("home")).content.seo;
  return { title: { absolute: title }, description };
}

/** Each section loads its own list, and hides itself when there is nothing in it. */
const views: SectionViews<HomeSections> = {
  hero: (props) => <Hero {...props} />,
  adventures: (props) => <PopularAdventures {...props} />,
  destinations: (props) => <TopDestinations {...props} />,
  weather: (props) => <WeatherUpdates {...props} />,
  seasons: (props) => <SeasonalPicks {...props} />,
  benefits: (props) => <Benefits {...props} />,
  departures: (props) => <FixedDepartures {...props} />,
  about: (props) => <AboutIntro {...props} />,
  albums: (props) => <TrekAlbums {...props} />,
  testimonials: (props) => <Testimonials {...props} />,
  associations: (props) => <Associations {...props} />,
  blogs: (props) => <LatestBlogs {...props} />,
  faq: (props) => <FaqSection {...props} />,
  cta: (props) => <FinalCta {...props} />,
};

export default async function HomePage() {
  return <PageSections page={await getSitePage("home")} views={views} />;
}
