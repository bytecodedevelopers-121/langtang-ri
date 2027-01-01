import { Container } from "@/components/ui/Container";
import type { HomeSections } from "@/features/site-pages/types/home.types";
import { cn } from "@/lib/utils";
import { benefitIcons } from "./benefit-icons";

/** Three to a row, but two or four fill the row by themselves. */
const columns: Record<number, string> = { 1: "", 2: "md:grid-cols-2", 4: "md:grid-cols-2 lg:grid-cols-4" };

export function Benefits({ items }: HomeSections["benefits"]) {
  return (
    <section aria-label="Why travel with us" className="bg-surface py-[60px]">
      <Container className={cn("grid gap-14 text-center", columns[items.length] ?? "md:grid-cols-3")}>
        {items.map((benefit, index) => {
          const icon = benefitIcons[benefit.icon as keyof typeof benefitIcons] ?? benefitIcons.ship;
          return (
            <div key={index} className="mx-auto max-w-[290px]">
              <svg viewBox={icon.viewBox} aria-hidden="true" className="mx-auto size-16 fill-brand">
                <path fillRule="evenodd" clipRule="evenodd" d={icon.path} />
              </svg>
              <h2 className="mt-10 font-serif text-2xl font-semibold text-ink">{benefit.title}</h2>
              {benefit.subtitle && <p className="mt-4">{benefit.subtitle}</p>}
              <p className="mt-4 leading-[19px] text-muted">{benefit.text}</p>
            </div>
          );
        })}
      </Container>
    </section>
  );
}
