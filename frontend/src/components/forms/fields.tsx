import { ChevronDown } from "lucide-react";
import type { ComponentProps, ReactNode } from "react";
import { cn } from "@/lib/utils";

/** Put this on a form for tinted boxes instead of the booking form's white ones. */
export const tintedFields = "[--field-bg:var(--color-blush)] [&_label]:font-normal";
/** Goes with `tintedFields` for large, light labels with a red star. */
export const lightLabels = "[&_label]:text-base [&_label]:text-muted [&_label>span]:text-brand";

const control = "w-full rounded-[10px] border border-line bg-(--field-bg,white) px-3.5 text-ink placeholder:text-muted hover:border-muted";

/** A label above its field. */
export function Field({ label, htmlFor, required, className, children }: { label: string; htmlFor: string; required?: boolean; className?: string; children: ReactNode }) {
  return (
    <div className={cn("min-w-0", className)}>
      <label htmlFor={htmlFor} className="mb-2 block text-sm font-bold text-ink">{label}{required && <span aria-hidden="true"> *</span>}</label>
      {children}
    </div>
  );
}

export const TextInput = ({ className, ...props }: ComponentProps<"input">) => <input {...props} className={cn(control, "h-[52px]", className)} />;

export const TextArea = ({ className, ...props }: ComponentProps<"textarea">) => <textarea {...props} className={cn(control, "py-2.5 text-sm leading-6", className)} />;

export function SelectInput({ className, children, ...props }: ComponentProps<"select">) {
  return (
    <div className={cn("relative", className)}>
      <select {...props} className={cn(control, "h-[52px] cursor-pointer appearance-none truncate pr-9")}>{children}</select>
      <ChevronDown aria-hidden="true" strokeWidth={1.5} className="pointer-events-none absolute top-1/2 right-3 size-4 -translate-y-1/2" />
    </div>
  );
}
