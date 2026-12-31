import { PackageCard } from "@/components/packages/PackageCard";
import { Container } from "@/components/ui/Container";
import { RichText } from "@/components/ui/RichText";
import { SectionHeading } from "@/components/ui/SectionHeading";
import type { TravelPackage } from "@/features/packages/types/package.types";

/** Trips to combine with this one, chosen in the admin. */
export function AddOnTrips({ intro, packages }: { intro: string; packages: TravelPackage[] }) {
  return (
    <section className="pt-16 lg:pt-20 print:hidden">
      <Container>
        <SectionHeading title="Extend Your Trip" />
        <RichText html={intro} className="mx-auto mt-4 max-w-[768px] text-center leading-[26px]" />
        <ul className="mt-12 flex flex-wrap justify-center gap-x-6 gap-y-[30px]">
          {packages.map((item) => <li key={item.slug} className="w-full min-w-0 sm:w-[calc(50%-12px)] lg:w-[calc(33.333%-16px)]"><PackageCard item={item} /></li>)}
        </ul>
      </Container>
    </section>
  );
}
