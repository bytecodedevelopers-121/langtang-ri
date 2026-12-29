import { CircleMinus, CirclePlus } from "lucide-react";
import { Container } from "@/components/ui/Container";
import { RichText } from "@/components/ui/RichText";
import { SectionHeading } from "@/components/ui/SectionHeading";
import type { HomeSections } from "@/features/site-pages/types/home.types";
import { toRichHtml } from "@/lib/content/rich-text";
import { faqJsonLd, serializeJsonLd } from "@/lib/seo/structured-data";

export function FaqSection({ heading, intro, items }: HomeSections["faq"]) {
  const faqs = items.map(({ question, answer }) => ({ question, answer: toRichHtml(answer) }));

  return (
    <section id="faq" className="py-10">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: serializeJsonLd(faqJsonLd(faqs)) }} />
      <Container>
        <SectionHeading title={heading}>{intro}</SectionHeading>
        <div className="mx-auto mt-[52px] max-w-[768px] divide-y divide-line">
          {faqs.map((faq, index) => (
            // A shared name lets the browser keep only one answer open.
            <details key={index} name="faq" open={index === 0} className="group py-7 first:pt-0">
              <summary className="flex cursor-pointer list-none items-start justify-between gap-6 font-display text-xl font-light text-ink [&::-webkit-details-marker]:hidden">
                {faq.question}
                <CirclePlus aria-hidden="true" className="size-6 shrink-0 text-brand group-open:hidden" />
                <CircleMinus aria-hidden="true" className="hidden size-6 shrink-0 text-brand group-open:block" />
              </summary>
              <RichText html={faq.answer} className="mt-2 max-w-[672px] leading-[26px] tracking-[0.025em]" />
            </details>
          ))}
        </div>
      </Container>
    </section>
  );
}
