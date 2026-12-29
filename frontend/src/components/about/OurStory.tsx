import Image from "next/image";
import { Container } from "@/components/ui/Container";
import { RichText } from "@/components/ui/RichText";
import type { AboutSections } from "@/features/site-pages/types/about.types";
import { toRichHtml } from "@/lib/content/rich-text";

const photo = "relative overflow-hidden rounded-[10px] bg-line";

export function OurStory({ heading, text, image, imageAlt, image2, image2Alt, image3, image3Alt }: AboutSections["story"]) {
  return (
    <section className="py-10">
      <Container className="grid items-center gap-12 lg:grid-cols-[660fr_562fr] lg:gap-[98px]">
        <div>
          <h2 className="max-w-[520px] font-display text-4xl leading-[1.22] text-ink md:text-5xl">{heading}</h2>
          <RichText html={toRichHtml(text)} className="mt-6 leading-[26px] tracking-[0.01em] text-ink [&>*+*]:mt-[26px]" />
        </div>
        <div className="grid h-[min(428px,76vw)] grid-cols-[239fr_299fr] grid-rows-2 gap-3 sm:gap-6">
          <div className={photo}>
            <Image src={image} alt={imageAlt} fill sizes="(min-width: 1024px) 240px, 45vw" className="object-cover" />
          </div>
          <div className={`${photo} row-span-2`}>
            <Image src={image3} alt={image3Alt} fill sizes="(min-width: 1024px) 300px, 55vw" className="object-cover" />
          </div>
          <div className={photo}>
            <Image src={image2} alt={image2Alt} fill sizes="(min-width: 1024px) 240px, 45vw" className="object-cover" />
          </div>
        </div>
      </Container>
    </section>
  );
}
