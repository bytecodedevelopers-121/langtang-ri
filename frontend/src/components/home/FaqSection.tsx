import { CircleMinus, CirclePlus } from "lucide-react";
import { Container } from "@/components/ui/Container";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { faqs } from "@/features/faqs/data/faqs";
import { faqJsonLd, serializeJsonLd } from "@/lib/seo/structured-data";

export function FaqSection() {
  return (
    <section id="faq" className="py-10">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: serializeJsonLd(faqJsonLd(faqs)) }} />
      <Container>
        <SectionHeading title="Frequently Asked Questions">
          The questions we hear most before a first trek. If yours isn’t here, ask us and a guide will answer.
        </SectionHeading>
        <div className="mx-auto mt-[52px] max-w-[768px] divide-y divide-line">
          {faqs.map((faq, index) => (
            // A shared name lets the browser keep only one answer open.
            <details key={faq.question} name="faq" open={index === 0} className="group py-7 first:pt-0">
              <summary className="flex cursor-pointer list-none items-start justify-between gap-6 font-display text-xl font-light text-ink [&::-webkit-details-marker]:hidden">
                {faq.question}
                <CirclePlus aria-hidden="true" className="size-6 shrink-0 text-brand group-open:hidden" />
                <CircleMinus aria-hidden="true" className="hidden size-6 shrink-0 text-brand group-open:block" />
              </summary>
              <p className="mt-2 max-w-[672px] leading-[26px] tracking-[0.025em]">{faq.answer}</p>
            </details>
          ))}
        </div>
      </Container>
    </section>
  );
}
