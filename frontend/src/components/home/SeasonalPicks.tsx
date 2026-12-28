import Image from "next/image";
import { Container } from "@/components/ui/Container";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { getFeaturedPackages } from "@/features/packages/api/get-packages";
import { SeasonalPicksCarousel } from "./SeasonalPicksCarousel";

export async function SeasonalPicks() {
  const packages = await getFeaturedPackages();
  if (packages.length === 0) return null;

  return (
    <section id="seasons" className="relative pt-12 pb-6">
      <div className="absolute inset-x-0 top-0 h-[466px] bg-blush">
        <Image src="/images/home/seasons-mountains.webp" alt="" fill sizes="100vw" className="object-cover" />
      </div>
      <Container className="relative">
        <SectionHeading title="Season’s Best Choices">
          Every season opens different trails. Pick the months you can travel and see the routes that are at their best.
        </SectionHeading>
        <SeasonalPicksCarousel packages={packages} />
      </Container>
    </section>
  );
}
