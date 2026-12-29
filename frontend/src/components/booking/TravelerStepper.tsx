import { Minus, Plus } from "lucide-react";
import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

const stepButton = "grid size-9 shrink-0 place-items-center rounded-md bg-[#faf7f6] text-ink hover:bg-blush disabled:pointer-events-none disabled:opacity-40";

interface TravelerStepperProps {
  value: number;
  max: number;
  onChange: (travelers: number) => void;
  /** The id of the text that names it. */
  labelledBy: string;
  className?: string;
  /** What to show for the number. */
  children: ReactNode;
}

export function TravelerStepper({ value, max, onChange, labelledBy, className, children }: TravelerStepperProps) {
  return (
    <div role="group" aria-labelledby={labelledBy} className={cn("flex h-[52px] items-center justify-between rounded-[10px] border border-line bg-white px-2", className)}>
      <button type="button" aria-label="One traveler fewer" disabled={value <= 1} onClick={() => onChange(value - 1)} className={stepButton}><Minus aria-hidden="true" className="size-4" /></button>
      <p role="status" className="text-sm">{children}</p>
      <button type="button" aria-label="One traveler more" disabled={value >= max} onClick={() => onChange(value + 1)} className={stepButton}><Plus aria-hidden="true" className="size-4" /></button>
    </div>
  );
}
