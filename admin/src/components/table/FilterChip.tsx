import { X } from "lucide-react";

/** Says that a list came already narrowed down, and lets the user undo it. */
export function FilterChip({ label, onClear }: { label: string; onClear: () => void }) {
  return (
    <p className="mb-4 inline-flex items-center gap-2 rounded-full bg-primary-container py-1 pr-1.5 pl-3 text-sm text-primary">
      {label}
      <button type="button" onClick={onClear} aria-label="Show all" className="rounded-full p-0.5 hover:bg-white">
        <X className="h-3.5 w-3.5" aria-hidden="true" />
      </button>
    </p>
  );
}
