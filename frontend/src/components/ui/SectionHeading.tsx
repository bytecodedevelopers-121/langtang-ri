import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

interface SectionHeadingProps {
  title: string;
  children?: ReactNode;
  align?: "center" | "left";
  className?: string;
}

export function SectionHeading({ title, children, align = "center", className }: SectionHeadingProps) {
  return (
    <div className={cn("max-w-[672px]", align === "center" && "mx-auto text-center", className)}>
      <h2 className="font-display text-4xl leading-[1.2] text-ink md:text-5xl">{title}</h2>
      {children && <p className="mt-5 leading-[26px] tracking-[0.025em]">{children}</p>}
    </div>
  );
}
