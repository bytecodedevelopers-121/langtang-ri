import { Container } from "@/components/ui/Container";
import type { AboutSections } from "@/features/site-pages/types/about.types";
import { AboutIcon } from "./AboutIcon";

export function MissionVisionValues({ items }: AboutSections["principles"]) {
  return (
    <section aria-label="Mission, vision and values" className="bg-blush py-12">
      <Container className="grid gap-12 text-center md:grid-cols-3">
        {items.map((item, index) => (
          <div key={index} className="mx-auto max-w-[280px]">
            <AboutIcon name={item.icon} className="mx-auto h-[68px] w-auto text-brand" />
            <h2 className="mt-9 font-serif text-2xl font-semibold text-ink">{item.title}</h2>
            <p className="mt-4 leading-[19px]">{item.text}</p>
          </div>
        ))}
      </Container>
    </section>
  );
}
