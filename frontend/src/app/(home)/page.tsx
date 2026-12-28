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

// Rebuilt at most every 5 minutes, and at once when content changes in the admin (api/revalidate).
export const revalidate = 300;

/** Each section loads its own data and hides itself when there is none. */
export default function HomePage() {
  return (
    <>
      <Hero />
      <PopularAdventures />
      <TopDestinations />
      <WeatherUpdates />
      <SeasonalPicks />
      <Benefits />
      <FixedDepartures />
      <AboutIntro />
      <TrekAlbums />
      <Testimonials />
      <Associations />
      <LatestBlogs />
      <FaqSection />
      <FinalCta />
    </>
  );
}
