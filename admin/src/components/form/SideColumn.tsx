import type { ReactNode } from "react";
import type { LucideIcon } from "lucide-react";

/** A wide main column for the writing, with the short settings beside it. On small screens they follow each other. */
export function SideColumn({ side, children }: { side: ReactNode; children: ReactNode }) {
  return (
    <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,1fr)_320px]">
      <div className="min-w-0 space-y-6">{children}</div>
      <aside className="min-w-0 space-y-4">{side}</aside>
    </div>
  );
}

interface SidePanelProps {
  title: string;
  icon: LucideIcon;
  description?: ReactNode;
  children?: ReactNode;
}

export function SidePanel({ title, icon: Icon, description, children }: SidePanelProps) {
  return (
    <section className="rounded-lg border border-gray-200 bg-gray-50/60 p-4">
      <h3 className="flex items-center gap-2 text-sm font-semibold text-gray-900"><Icon aria-hidden="true" className="h-4 w-4 text-indigo-600" />{title}</h3>
      {description && <p className="mt-1 text-xs text-gray-500">{description}</p>}
      {children && <div className="mt-3 space-y-3">{children}</div>}
    </section>
  );
}
