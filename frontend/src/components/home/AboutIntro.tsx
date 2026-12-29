import { Handshake, Shovel, UserRound, type LucideIcon } from "lucide-react";
import Image from "next/image";
import { ButtonLink } from "@/components/ui/Button";
import { Container } from "@/components/ui/Container";
import { RichText } from "@/components/ui/RichText";
import type { HomeSections } from "@/features/site-pages/types/home.types";
import { toRichHtml } from "@/lib/content/rich-text";

const icons: Record<string, LucideIcon> = { shovel: Shovel, person: UserRound, handshake: Handshake };

export function AboutIntro({ heading, text, image, imageAlt, badgeNumber, badgeLabel, items, buttonLabel, buttonLink }: HomeSections["about"]) {
  return (
    <section id="about" className="py-10">
      <Container className="grid items-center gap-12 lg:grid-cols-[493fr_727fr] lg:gap-[99px]">
        <div className="relative aspect-[493/698] w-full max-w-[493px] overflow-hidden rounded-[20px] max-lg:mx-auto">
          <Image src={image} alt={imageAlt} fill sizes="(min-width: 540px) 493px, 92vw" className="object-cover" />
          {badgeNumber && (
            <p className="absolute top-[27px] right-7 w-[152px] rounded-[10px] border border-brand bg-blush py-5 text-center font-serif text-xl leading-[27px] font-semibold shadow-card">
              <span className="block font-display text-4xl leading-9 font-normal text-brand">{badgeNumber}</span> {badgeLabel}
            </p>
          )}
        </div>
        <div>
          <h2 className="font-display text-4xl text-ink md:text-5xl">{heading}</h2>
          <RichText html={toRichHtml(text)} className="mt-8 leading-[26px] tracking-[0.025em]" />
          {items.length > 0 && (
            <ul className="mt-6 grid gap-6 sm:grid-cols-3">
              {items.map((item, index) => {
                const Icon = icons[item.icon] ?? Shovel;
                return (
                  <li key={index}>
                    <span className="grid size-[60px] place-items-center rounded-full bg-blush text-brand"><Icon aria-hidden="true" strokeWidth={1.75} /></span>
                    <h3 className="mt-4 font-display text-xl font-light text-ink">{item.title}</h3>
                    <p className="mt-1 text-ink">{item.text}</p>
                  </li>
                );
              })}
            </ul>
          )}
          <ButtonLink href={buttonLink} arrow className="mt-10">{buttonLabel}</ButtonLink>
        </div>
      </Container>
    </section>
  );
}
