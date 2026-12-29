import { CircleCheck } from "lucide-react";
import { useEffect, useRef, type ReactNode } from "react";
import { ButtonLink } from "@/components/ui/Button";
import { cn } from "@/lib/utils";

interface FormSavedProps {
  title: string;
  children: ReactNode;
  link: { label: string; href: string };
  className?: string;
}

/** Takes a form's place once it has been sent. */
export function FormSaved({ title, children, link, className }: FormSavedProps) {
  const heading = useRef<HTMLHeadingElement>(null);

  // The button that was pressed is gone, so move there and let screen readers announce it.
  useEffect(() => heading.current?.focus(), []);

  return (
    <section className={cn("text-center", className)}>
      <CircleCheck aria-hidden="true" strokeWidth={1.5} className="mx-auto size-12 text-[#2e7d32]" />
      <h2 ref={heading} tabIndex={-1} className="mt-4 scroll-mt-32 font-display text-[32px] leading-tight text-ink outline-none">{title}</h2>
      {children}
      <ButtonLink href={link.href} className="mt-6">{link.label}</ButtonLink>
    </section>
  );
}
