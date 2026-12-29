import Image from "next/image";
import { Container } from "@/components/ui/Container";
import { getMapTreks } from "@/features/regions/api/get-map-treks";
import type { HomeSections } from "@/features/site-pages/types/home.types";
import { RegionMap } from "./RegionMap";

export async function Hero({ heading, image }: HomeSections["hero"]) {
  const treks = await getMapTreks();

  return (
    <section className="group/hero relative flex min-h-[640px] flex-col overflow-hidden bg-ink lg:min-h-[min(841px,100svh)]">
      <Image src={image} alt="" fill preload sizes="100vw" className="object-cover transition-transform duration-[1200ms] ease-[cubic-bezier(0.22,1,0.36,1)] group-has-[[data-zoomed]]/hero:scale-[1.12]" />
      <div className="absolute inset-0 bg-black/20" />
      {/* Darkens the photo while a region is open. */}
      <div className="absolute inset-0 bg-ink opacity-0 transition-opacity duration-700 group-has-[[data-zoomed]]/hero:opacity-45" />
      <Container className="relative flex grow flex-col justify-end pt-24 pb-14 lg:pt-28">
        <RegionMap treks={treks} />
        <h1 className="pointer-events-none relative mt-6 max-w-[370px] font-display text-5xl leading-[1.22] text-surface sm:text-[64px] lg:-mt-40">
          {heading}
        </h1>
      </Container>
    </section>
  );
}
