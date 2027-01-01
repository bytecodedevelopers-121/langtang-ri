import Image from "next/image";
import { Container } from "@/components/ui/Container";
import { getMapTreks } from "@/features/regions/api/get-map-treks";
import type { HomeSections } from "@/features/site-pages/types/home.types";
import { RegionMap } from "./RegionMap";

export async function Hero({ heading, image }: HomeSections["hero"]) {
  const treks = await getMapTreks();

  return (
    <section className="group/hero relative flex min-h-[max(640px,100svh)] flex-col overflow-clip bg-ink">
      <Image src={image} alt="" fill preload sizes="100vw" className="object-cover transition-transform duration-[1200ms] ease-[cubic-bezier(0.22,1,0.36,1)] group-has-[[data-zoomed=region]]/hero:scale-[1.12] group-has-[[data-zoomed=package]]/hero:scale-[1.35] motion-reduce:transition-none" />
      <div className="absolute inset-0 bg-black/20" />
      {/* Darkens the photo while a region or package is open. */}
      <div className="absolute inset-0 bg-ink opacity-0 transition-opacity duration-700 group-has-[[data-zoomed=region]]/hero:opacity-45 group-has-[[data-zoomed=package]]/hero:opacity-60" />
      <Container className="relative grid grow grid-cols-1 pt-24 pb-14 lg:pt-28">
        <RegionMap treks={treks}>
          <h1 className="pointer-events-none relative mt-6 max-w-[370px] font-display text-5xl leading-[1.22] text-surface transition-opacity duration-500 group-has-[[data-zoomed=package]]/hero:opacity-0 motion-reduce:transition-none sm:text-[64px] lg:-mt-40">
            {heading}
          </h1>
        </RegionMap>
      </Container>
    </section>
  );
}
