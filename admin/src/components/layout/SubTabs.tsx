import { cn } from "@/utils";
import type { TabItem } from "./Tabs";

interface SubTabsProps {
  /** The name of the tab these belong to. */
  label: string;
  tabs: TabItem[];
  value: string;
  onChange: (value: string) => void;
}

/** The parts of one tab, under `Tabs`. */
export function SubTabs({ label, tabs, value, onChange }: SubTabsProps) {
  return (
    <div role="group" aria-label={label} className="mb-6 flex flex-wrap gap-2">
      {tabs.map((tab) => (
        <button
          key={tab.value}
          type="button"
          aria-pressed={value === tab.value}
          onClick={() => onChange(tab.value)}
          className={cn(
            "inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-sm font-medium transition-colors",
            value === tab.value ? "border-indigo-600 bg-indigo-50 text-indigo-700" : "border-gray-300 text-gray-600 hover:border-gray-400 hover:text-gray-900",
          )}
        >
          {tab.icon && <tab.icon aria-hidden="true" className="h-4 w-4" />}
          {tab.label}
          {tab.hasUnsavedChanges && (
            <span title="Not saved yet" className="inline-block h-2 w-2 rounded-full bg-amber-500 align-middle">
              <span className="sr-only">(not saved yet)</span>
            </span>
          )}
        </button>
      ))}
    </div>
  );
}
