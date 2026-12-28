import { Container } from "@/components/ui/Container";
import { AboutIcon } from "./AboutIcon";

const items = [
  { icon: "mission", title: "Mission", text: "To give anyone, from any corner of the world, the best possible travel experience." },
  { icon: "vision", title: "Vision", text: "Himalayan journeys that visitors remember and mountain communities benefit from." },
  { icon: "values", title: "Values", text: "Safety first, honest advice, and respect for the people and places we visit." },
] as const;

export function MissionVisionValues() {
  return (
    <section aria-label="Mission, vision and values" className="bg-blush py-12">
      <Container className="grid gap-12 text-center md:grid-cols-3">
        {items.map((item) => (
          <div key={item.icon} className="mx-auto max-w-[280px]">
            <AboutIcon name={item.icon} className="mx-auto h-[68px] w-auto text-brand" />
            <h2 className="mt-9 font-serif text-2xl font-semibold text-ink">{item.title}</h2>
            <p className="mt-4 leading-[19px]">{item.text}</p>
          </div>
        ))}
      </Container>
    </section>
  );
}
