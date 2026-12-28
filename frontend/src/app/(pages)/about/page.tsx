import type { Metadata } from "next";
import { CompanyTimeline } from "@/components/about/CompanyTimeline";
import { GatheringMoments } from "@/components/about/GatheringMoments";
import { MissionVisionValues } from "@/components/about/MissionVisionValues";
import { OurStory } from "@/components/about/OurStory";
import { PageHero } from "@/components/sections/PageHero";
import { routes } from "@/config/routes";

export const metadata: Metadata = {
  title: "About Us",
  description:
    "Meet Langtang Ri Trekking: customizable treks and tours across Nepal, Bhutan, Tibet and India, guided by the people who call the Himalayas home.",
};

export default function AboutPage() {
  return (
    <>
      <PageHero
        title="About Us"
        description="Unforgettable travel experiences in the Himalayas, guided by the people who call them home."
        image="/images/about/about-hero.webp"
        path={routes.about}
      />
      <OurStory />
      <MissionVisionValues />
      <CompanyTimeline />
      <GatheringMoments />
    </>
  );
}
