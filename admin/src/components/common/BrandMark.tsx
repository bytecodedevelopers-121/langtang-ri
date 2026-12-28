import { Mountain } from "lucide-react";
import { COMPANY_INFO } from "@/constants";

interface BrandMarkProps {
  /** Icon only, for the collapsed sidebar. */
  iconOnly?: boolean;
}

// Text logo until the real one is designed. Swap the contents for an <img> then.
export function BrandMark({ iconOnly = false }: BrandMarkProps) {
  return (
    <span className="flex items-center gap-2.5 text-white" role="img" aria-label={COMPANY_INFO.name}>
      <Mountain className="h-6 w-6 shrink-0 text-brand-blue" aria-hidden />
      {!iconOnly && <span className="font-display text-lg font-semibold tracking-tight">{COMPANY_INFO.name}</span>}
    </span>
  );
}
