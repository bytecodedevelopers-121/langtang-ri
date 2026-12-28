import type { ReactNode } from "react";
import { Container } from "@/components/ui/Container";

/** Full-width message for the not-found and error pages. */
export function StatusMessage({ title, children, action }: { title: string; children: ReactNode; action: ReactNode }) {
  return (
    <section className="bg-ink pt-[70px] text-slate-300">
      <Container className="flex min-h-[60vh] flex-col items-center justify-center py-20 text-center">
        <h1 className="font-display text-4xl text-white md:text-5xl">{title}</h1>
        <p className="mt-5 mb-8 max-w-md leading-[26px]">{children}</p>
        {action}
      </Container>
    </section>
  );
}
