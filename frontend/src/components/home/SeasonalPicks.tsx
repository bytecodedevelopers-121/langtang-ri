import Image from "next/image";
import { Container } from "@/components/ui/Container";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { getFeaturedPackages } from "@/features/packages/api/get-packages";
import type { HomeSections } from "@/features/site-pages/types/home.types";
import { SeasonalPicksCarousel } from "./SeasonalPicksCarousel";

export async function SeasonalPicks({ heading, intro, image }: HomeSections["seasons"]) {
  const packages = await getFeaturedPackages();
  if (packages.length === 0) return null;

  return (
    <section id="seasons" className="relative pt-12 pb-6">
      <div className="absolute inset-x-0 top-0 h-[466px] bg-blush">
        <Image src={image} alt="" fill sizes="100vw" className="object-cover" />
      </div>
      <Container className="relative">
        <SectionHeading title={heading}>{intro}</SectionHeading>
        <SeasonalPicksCarousel packages={packages} />
      </Container>
    </section>
  );
}
