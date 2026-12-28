import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

/** The page's 1320px content column. */
export function Container({ children, className }: { children: ReactNode; className?: string }) {
  return <div className={cn("mx-auto w-full max-w-[1368px] px-5 sm:px-6", className)}>{children}</div>;
}
