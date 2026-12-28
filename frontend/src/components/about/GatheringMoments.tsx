import Image from "next/image";
import { Container } from "@/components/ui/Container";
import { AboutIcon } from "./AboutIcon";

const items = [
  { icon: "boot", title: "Tailored Experiences", text: "Customized trips that match your adventure style, from trekking to cultural exploration." },
  { icon: "person", title: "Local Expertise", text: "Our team’s deep knowledge of the region ensures an authentic and enriching journey." },
  { icon: "leaf", title: "Eco-Friendly Focus", text: "We promote sustainable travel, preserving the environment and uplifting local communities." },
] as const;

export function GatheringMoments() {
  return (
    <section className="relative overflow-hidden bg-ink py-24 text-center text-surface lg:pt-[130px] lg:pb-[100px]">
      <Image src="/images/about/snowfield.webp" alt="" fill sizes="100vw" className="object-cover" />
      <div className="absolute inset-0 bg-linear-to-b from-black/25 to-black" />
      <Container className="relative">
        <h2 className="font-display text-4xl leading-[1.2] md:text-5xl">Gathering moments</h2>
        <p className="mx-auto mt-5 max-w-[650px] leading-[26px] tracking-[0.025em]">
          The summit is one photo. The tea houses, the people and the quiet mornings are what you take home, and we plan every trip to leave room for them.
        </p>
        <ul className="mx-auto mt-12 grid max-w-[1227px] gap-6 md:grid-cols-3">
          {items.map((item) => (
            <li key={item.icon} className="rounded-[20px] bg-white/10 px-7 pt-6 pb-8 backdrop-blur-[2px]">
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
