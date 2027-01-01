import type { ReactNode } from "react";
import type { LucideIcon } from "lucide-react";

interface FormSectionProps {
  title: string;
  description?: string;
  icon?: LucideIcon;
  columns?: 1 | 2 | 3 | 4;
  children: ReactNode;
}

const COLUMN_CLASS: Record<1 | 2 | 3 | 4, string> = {
  1: "",
  2: "sm:grid-cols-2",
  3: "sm:grid-cols-2 lg:grid-cols-3",
  4: "sm:grid-cols-2 lg:grid-cols-4",
};

export function FormSection({ title, description, icon: Icon, columns = 2, children }: FormSectionProps) {
  return (
    <section className="border-b border-gray-100 pb-5 last:border-0 last:pb-0">
      <div className="mb-3">
        <h3 className="flex items-center gap-2 text-sm font-semibold text-gray-900">{Icon && <Icon aria-hidden="true" className="h-4 w-4 text-indigo-600" />}{title}</h3>
        {description && <p className="mt-0.5 text-xs text-gray-500">{description}</p>}
      </div>
      <div className={`grid grid-cols-1 gap-3 ${COLUMN_CLASS[columns]}`}>{children}</div>
    </section>
  );
}
