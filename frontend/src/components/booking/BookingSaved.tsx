import { CircleCheck } from "lucide-react";
import { useEffect, useRef } from "react";
import { ButtonLink } from "@/components/ui/Button";
import { routes } from "@/config/routes";

/** Takes the form's place once the booking is saved. */
export function BookingSaved({ reference }: { reference: string }) {
  const heading = useRef<HTMLHeadingElement>(null);

  // The button that was pressed is gone, so move there and let screen readers announce it.
  useEffect(() => heading.current?.focus(), []);

  return (
    <section className="rounded-xl border border-line bg-white p-6 text-center sm:p-10">
      <CircleCheck aria-hidden="true" strokeWidth={1.5} className="mx-auto size-12 text-[#2e7d32]" />
      <h2 ref={heading} tabIndex={-1} className="mt-4 scroll-mt-32 font-display text-[32px] leading-tight text-ink outline-none">Your booking is saved</h2>
      <p className="mt-4">Your booking reference is</p>
      <p className="mt-1 text-2xl font-bold tracking-wide text-brand">{reference}</p>
      <p className="mx-auto mt-4 max-w-md leading-[26px]">Please keep it for when you contact us. No payment has been taken.</p>
      <ButtonLink href={routes.packages} className="mt-6">See More Packages</ButtonLink>
    </section>
  );
}
