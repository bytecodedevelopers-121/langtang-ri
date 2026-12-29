import Image from "next/image";
import { Container } from "@/components/ui/Container";
import { Logo } from "@/components/ui/Logo";
import { RichText } from "@/components/ui/RichText";
import type { ManagingDirectorSections } from "@/features/site-pages/types/managing-director.types";
import { toRichHtml } from "@/lib/content/rich-text";

export function DirectorProfile({ heading, text, image, imageAlt }: ManagingDirectorSections["profile"]) {
  return (
    <section aria-labelledby="director" className="relative overflow-hidden bg-surface pt-12 pb-24 lg:pb-[101px]">
      <Image src="/images/managing-director/mountains.svg" alt="" width={416} height={111} unoptimized className="pointer-events-none absolute bottom-0 left-0 hidden lg:block" />
      <Container className="relative grid items-center gap-12 lg:grid-cols-[640fr_541fr] lg:gap-[136px]">
        <div>
          <h2 id="director" className="font-display text-4xl leading-[1.22] text-ink md:text-5xl">{heading}</h2>
          <RichText html={toRichHtml(text)} className="mt-6 leading-[26px] tracking-[0.01em] text-ink [&>*+*]:mt-[26px]" />
        </div>
        <div className="relative mx-auto w-full max-w-[541px]">
          <div className="relative aspect-[849/960] overflow-hidden rounded-[20px] bg-line">
            <Image src={image} alt={imageAlt} fill sizes="(min-width: 1024px) 541px, 100vw" className="object-cover object-top" />
          </div>
          <div className="absolute -bottom-[53px] left-4 rounded-[10px] border border-brand-dark bg-white px-8 py-4 shadow-card sm:px-[46px] lg:-left-[89px]">
            <Logo tone="red" className="h-auto w-[180px] sm:w-[220px]" />
          </div>
        </div>
      </Container>
    </section>
  );
}
