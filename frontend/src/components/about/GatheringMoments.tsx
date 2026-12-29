import Image from "next/image";
import { Container } from "@/components/ui/Container";
import type { AboutSections } from "@/features/site-pages/types/about.types";
import { AboutIcon } from "./AboutIcon";

export function GatheringMoments({ heading, intro, image, items }: AboutSections["moments"]) {
  return (
    <section className="relative overflow-hidden bg-ink py-24 text-center text-surface lg:pt-[130px] lg:pb-[100px]">
      <Image src={image} alt="" fill sizes="100vw" className="object-cover" />
      <div className="absolute inset-0 bg-linear-to-b from-black/25 to-black" />
      <Container className="relative">
        <h2 className="font-display text-4xl leading-[1.2] md:text-5xl">{heading}</h2>
        {intro && <p className="mx-auto mt-5 max-w-[650px] leading-[26px] tracking-[0.025em]">{intro}</p>}
        <ul className="mx-auto mt-12 grid max-w-[1227px] gap-6 md:grid-cols-3">
          {items.map((item, index) => (
            <li key={index} className="rounded-[20px] bg-white/10 px-7 pt-6 pb-8 backdrop-blur-[2px]">
              <AboutIcon name={item.icon} className="mx-auto size-[60px]" />
              <h3 className="mt-5 font-serif text-2xl font-semibold">{item.title}</h3>
              <p className="mt-5 leading-[19px] text-surface/90">{item.text}</p>
            </li>
          ))}
        </ul>
      </Container>
    </section>
  );
}
