import type { ReactNode } from "react";
import { Container } from "@/components/ui/Container";
import { RichText } from "@/components/ui/RichText";
import { SectionHeading } from "@/components/ui/SectionHeading";
import type { PermitsSections } from "@/features/site-pages/types/permits.types";
import { toRichHtml } from "@/lib/content/rich-text";
import { FeeTable } from "./FeeTable";
import { HeritageHighlights } from "./HeritageHighlights";
import { LabelledNotes } from "./LabelledNotes";
import { ProtectedAreaCard } from "./ProtectedAreaCard";
import { RestrictedAreas } from "./RestrictedAreas";

const subheading = "font-display text-3xl leading-[1.2] text-ink md:text-[32px]";

/** A draft may hold something that isn't a number yet; that shows as it was typed. */
const grouped = (value: string) => (/^\d+$/.test(value) ? Number(value).toLocaleString("en-US") : value);
const usd = (amount: string) => amount && <span className="font-semibold">USD {grouped(amount)}</span>;

function Section({ id, children }: { id: string; children: ReactNode }) {
  return <section id={id} className="py-10"><Container>{children}</Container></section>;
}

export function ParksSection({ heading, intro, items }: PermitsSections["parks"]) {
  return (
    <Section id="parks">
      <SectionHeading title={heading}>{intro}</SectionHeading>
      <ul className="mt-14 grid gap-6 lg:grid-cols-2">
        {items.map((area, index) => <ProtectedAreaCard key={index} area={area} />)}
      </ul>
    </Section>
  );
}

export function PeaksSection({ heading, intro, items, processHeading, process }: PermitsSections["peaks"]) {
  return (
    <Section id="peaks">
      <SectionHeading title={heading} className="mb-14">{intro}</SectionHeading>
      <FeeTable
        caption="Climbing permit fees by peak and season"
        isNumbered
        minWidth="min-w-[1040px]"
        columns={[
          { label: "Mountain/Peaks" },
          { label: "Height (m)" },
          { label: "Himalayan Range", isText: true },
          { label: "Spring (Mar–May)" },
          { label: "Autumn (Sep–Nov)" },
          { label: "Winter (Dec–Feb)" },
          { label: "Summer (Jun–Aug)" },
        ]}
        rows={items.map((peak) => [peak.name, grouped(peak.height), peak.range, usd(peak.spring), usd(peak.autumn), usd(peak.winter), usd(peak.summer)])}
      />
      <h3 className={`mt-12 ${subheading}`}>{processHeading}</h3>
      <LabelledNotes notes={process} />
    </Section>
  );
}

export function RestrictedSection({ heading, intro, items }: PermitsSections["restricted"]) {
  return (
    <Section id="restricted-areas">
      <h2 className={subheading}>{heading}</h2>
      {intro && <p className="mt-5 leading-[26px] tracking-[0.01em]">{intro}</p>}
      <RestrictedAreas areas={items} />
    </Section>
  );
}

export function HeritageSection({ heading, intro, items, fees }: PermitsSections["heritage"]) {
  return (
    <Section id="heritage-sites">
      <SectionHeading title={heading}>{intro}</SectionHeading>
      <HeritageHighlights sites={items} />
      <div className="mt-20">
        <FeeTable
          caption="Entry fees by site and nationality"
          minWidth="min-w-[680px]"
          columns={[{ label: "Site Name" }, { label: "Foreign Nationals (NPR)" }, { label: "SAARC Nationals (NPR)" }, { label: "Chinese Nationals (NPR)" }]}
          rows={fees.map(({ name, foreign, saarc, chinese }) => [name, foreign, saarc, chinese])}
        />
      </div>
    </Section>
  );
}

export function TipsSection({ heading, items, text }: PermitsSections["tips"]) {
  return (
    <Section id="tips">
      <h2 className={subheading}>{heading}</h2>
      <LabelledNotes notes={items} />
      <RichText html={toRichHtml(text)} className="mt-6 leading-[26px] tracking-[0.01em] [&>*+*]:mt-[26px]" />
    </Section>
  );
}
