import Image from "next/image";
import { ButtonLink } from "@/components/ui/Button";
import { Container } from "@/components/ui/Container";
import type { HomeSections } from "@/features/site-pages/types/home.types";
import { CloudReveal } from "./CloudReveal";

/** Closes the home page, and only the home page. */
export function FinalCta({ heading, image, buttonLabel, buttonLink, secondButtonLabel, secondButtonLink }: HomeSections["cta"]) {
  return (
    <section aria-labelledby="final-cta" className="pt-10 pb-16">
      <Container>
        <CloudReveal
          className="flex min-h-[475px] flex-col items-center justify-center rounded-[40px] bg-ink px-6 py-16 text-center shadow-card"
          background={
            <>
              <Image src={image} alt="" fill sizes="(min-width: 1368px) 1320px, 100vw" className="object-cover" />
              <div className="absolute inset-0 bg-black/20" />
            </>
          }
        >
          <h2 id="final-cta" className="max-w-[640px] font-display text-4xl leading-[1.22] text-white [text-shadow:0_2px_24px_rgb(0_0_0/0.6)] md:text-5xl">{heading}</h2>
          <div className="mt-8 flex flex-wrap justify-center gap-[18px]">
            <ButtonLink href={buttonLink} variant="light" arrow>{buttonLabel}</ButtonLink>
            <ButtonLink href={secondButtonLink} variant="ghost">{secondButtonLabel}</ButtonLink>
          </div>
        </CloudReveal>
      </Container>
    </section>
  );
}
