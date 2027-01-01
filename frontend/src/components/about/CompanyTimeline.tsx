import Image from "next/image";
import { Container } from "@/components/ui/Container";
import { SectionHeading } from "@/components/ui/SectionHeading";
import type { AboutSections } from "@/features/site-pages/types/about.types";

/** Milestones either side of a centre line; on small screens, all to the right of it. Hidden without any. */
export function CompanyTimeline({ heading, intro, items }: AboutSections["timeline"]) {
  if (items.length === 0) return null;

  return (
    <section id="history" className="py-10">
      <Container>
        <SectionHeading title={heading} className="max-w-[720px]">{intro}</SectionHeading>
        <ol className="relative mt-20 space-y-10 before:absolute before:top-7 before:bottom-10 before:left-[17px] before:w-0.5 before:bg-[#ff9292] lg:space-y-[26px] lg:before:left-1/2 lg:before:-translate-x-1/2">
          {items.map((milestone, index) => (
            <li
              key={index}
              className="group relative pl-14 lg:w-1/2 lg:odd:ml-auto lg:odd:pl-[180px] lg:even:pr-[180px] lg:even:pl-0"
            >
              <span
                aria-hidden="true"
                className="absolute top-2.5 left-0 size-9 rounded-full bg-brand lg:group-odd:-left-[18px] lg:group-even:right-[-18px] lg:group-even:left-auto"
              />
              <span
                aria-hidden="true"
                className="absolute top-[27px] hidden h-0.5 w-[153px] bg-brand lg:block lg:group-odd:left-0 lg:group-even:right-0"
              />
              <div className="max-w-[416px] lg:group-even:ml-auto">
                <h3 className="mb-1 leading-6 text-brand lg:group-even:text-right">{milestone.year}</h3>
                <div className="overflow-hidden rounded-b-[10px] bg-blush">
                  <div className="relative h-[210px] bg-line">
                    {milestone.image && <Image src={milestone.image} alt="" fill sizes="(min-width: 480px) 416px, 85vw" className="object-cover" />}
                  </div>
                  <p className="px-[17px] py-4 text-sm leading-6">{milestone.text}</p>
                </div>
              </div>
            </li>
          ))}
        </ol>
      </Container>
    </section>
  );
}
