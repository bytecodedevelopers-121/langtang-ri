import { cn } from "@/lib/utils";

interface CarouselDotsProps {
  /** One accessible name per dot. */
  labels: string[];
  active: number;
  onSelect: (index: number) => void;
  className?: string;
}

export function CarouselDots({ labels, active, onSelect, className }: CarouselDotsProps) {
  if (labels.length < 2) return null;
  return (
    <div className={cn("flex justify-center", className)}>
      {labels.map((label, index) => (
        <button
          // Two reviewers can share a name.
          key={index}
          type="button"
          aria-label={label}
          aria-current={index === active ? "true" : undefined}
          onClick={() => onSelect(index)}
          className="grid h-8 w-[34px] place-items-center"
        >
          <span className={cn("size-3 rounded-full border border-brand-dark transition-colors", index === active && "border-brand bg-brand")} />
        </button>
      ))}
    </div>
  );
}
