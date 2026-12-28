import { Container } from "@/components/ui/Container";
import { benefitIcons } from "./benefit-icons";

const benefits = [
  {
    icon: "ship",
    title: "Luxury Tours & Travel",
    subtitle: "Book With Confidence",
    text: "Clear prices, clear inclusions and one person to talk to from your first question to your flight home.",
  },
  {
    icon: "plane",
    title: "Flights & Transfers",
    subtitle: "Stress-free Experience",
    text: "Airport pickups, mountain flights and permits are arranged for you, so you only have to think about the trail.",
  },
  {
    icon: "bus",
    title: "Overland Journeys",
    subtitle: "Flexible Tour Options",
    text: "Add days, change the route or travel privately. Every itinerary can be shaped around your group.",
  },
] as const;

export function Benefits() {
  return (
    <section aria-label="Why travel with us" className="bg-surface py-[60px]">
      <Container className="grid gap-14 text-center md:grid-cols-3">
        {benefits.map((benefit) => {
          const icon = benefitIcons[benefit.icon];
          return (
            <div key={benefit.icon} className="mx-auto max-w-[290px]">
              <svg viewBox={icon.viewBox} aria-hidden="true" className="mx-auto size-16 fill-brand">
                <path fillRule="evenodd" clipRule="evenodd" d={icon.path} />
              </svg>
              <h2 className="mt-10 font-serif text-2xl font-semibold text-ink">{benefit.title}</h2>
              <p className="mt-4">{benefit.subtitle}</p>
              <p className="mt-4 leading-[19px] text-muted">{benefit.text}</p>
            </div>
          );
        })}
      </Container>
    </section>
  );
}
