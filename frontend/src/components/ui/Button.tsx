import Link from "next/link";
import type { ReactNode } from "react";
import { cn } from "@/lib/utils";
import { ArrowIcon } from "./ArrowIcon";

const variants = {
  primary: "bg-brand text-white hover:bg-brand-dark",
  outline: "border border-brand text-brand hover:bg-brand hover:text-white",
  light: "bg-surface text-brand hover:bg-white",
  ghost: "border border-line text-white hover:bg-white hover:text-ink",
} as const;

interface ButtonLinkProps {
  href: string;
  children: ReactNode;
  variant?: keyof typeof variants;
  arrow?: boolean;
  className?: string;
  /** Says what the link is about when its text alone doesn't, e.g. "Book Now". */
  "aria-label"?: string;
}

/** A pill-shaped link. */
export function ButtonLink({ href, children, variant = "primary", arrow = false, className, ...rest }: ButtonLinkProps) {
  return (
    <Link
      href={href}
      prefetch={false}
      className={cn(
        "inline-flex h-[58px] shrink-0 items-center justify-center gap-1.5 rounded-full px-[30px] font-button text-[15px] whitespace-nowrap transition-colors",
        variants[variant],
        className,
      )}
      {...rest}
    >
      {children}
      {arrow && <ArrowIcon />}
    </Link>
  );
}
