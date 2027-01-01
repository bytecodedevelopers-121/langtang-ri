import { AssociationLogo } from "@/components/ui/AssociationLogo";
import { Container } from "@/components/ui/Container";
import type { HomeSections } from "@/features/site-pages/types/home.types";

export function Associations({ heading, items }: HomeSections["associations"]) {
  // A draft's logo may not have its picture yet.
  const logos = items.filter(({ image }) => image);
  if (logos.length === 0) return null;
  return (
    <section aria-labelledby="associations-title" className="bg-blush py-10">
      <Container className="flex flex-col gap-8 lg:flex-row lg:items-center">
        <h2 id="associations-title" className="font-serif text-2xl font-semibold text-ink lg:w-[274px] lg:shrink-0 lg:border-r lg:border-slate-300 lg:py-[18px] lg:pr-16">
          {heading}
        </h2>
        <ul className="flex flex-wrap items-center gap-x-[46px] gap-y-6">
          {logos.map((item, index) => <li key={index}><AssociationLogo item={item} className="h-12 max-w-[188px]" /></li>)}
        </ul>
      </Container>
    </section>
  );
}
