import Image from "next/image";
import { ButtonLink } from "@/components/ui/Button";
import { Container } from "@/components/ui/Container";
import { routes } from "@/config/routes";

export function FinalCta() {
  return (
    <section className="pt-10 pb-16">
      <Container>
        <div className="relative flex min-h-[475px] flex-col items-center justify-center overflow-hidden rounded-[40px] bg-ink px-6 py-16 text-center shadow-card">
          <Image src="/images/home/cta-sunset.webp" alt="" fill sizes="(min-width: 1368px) 1320px, 100vw" className="object-cover" />
          <div className="absolute inset-0 bg-black/20" />
          <h2 className="relative max-w-[640px] font-display text-4xl leading-[1.22] text-white md:text-5xl">Your Route Is Waiting To Be Stamped.</h2>
          <div className="relative mt-8 flex flex-wrap justify-center gap-[18px]">
            <ButtonLink href={routes.packages} variant="light" arrow>View All Packages</ButtonLink>
            <ButtonLink href={routes.contact} variant="ghost">Contact Us</ButtonLink>
          </div>
        </div>
      </Container>
    </section>
  );
}
