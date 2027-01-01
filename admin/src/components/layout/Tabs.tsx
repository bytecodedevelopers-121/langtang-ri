import type { LucideIcon } from "lucide-react";
import { cn } from "@/utils";

export interface TabItem {
  value: string;
  label: string;
  icon?: LucideIcon;
  /** Marks a tab whose form isn't saved yet. */
  hasUnsavedChanges?: boolean;
  /** How many things in it wait for an answer. */
  newCount?: number;
}

interface TabsProps {
  tabs: TabItem[];
  value: string;
  onChange: (value: string) => void;
}

/** The open tab may be one that was slid out of view. */
const showTab = (tab: HTMLButtonElement | null) => tab?.scrollIntoView?.({ block: "nearest", inline: "nearest" });

export function Tabs({ tabs, value, onChange }: TabsProps) {
  return (
    // When the tabs don’t fit, they slide sideways on a phone and take a second row on anything wider.
    // `relative` keeps the hidden “not saved yet” text inside, so that it can't widen the page.
    <div className="relative overflow-x-auto">
      <div className="flex gap-x-1 border-b border-gray-200 max-md:min-w-max md:flex-wrap">
        {tabs.map((tab) => (
          <button
            key={tab.value}
            type="button"
            ref={value === tab.value ? showTab : undefined}
            onClick={() => onChange(tab.value)}
            className={cn(
              "-mb-px inline-flex items-center gap-1.5 border-b-2 px-2.5 py-2.5 whitespace-nowrap text-sm font-medium transition-colors",
              value === tab.value
                ? "border-indigo-600 text-indigo-600"
                : "border-transparent text-gray-500 hover:border-gray-300 hover:text-gray-800",
            )}
          >
            {tab.icon && <tab.icon aria-hidden="true" className="h-4 w-4" />}
            {tab.label}
            {Boolean(tab.newCount) && <span className="rounded-full bg-amber-100 px-2 py-0.5 text-xs font-medium text-amber-800">{tab.newCount} new</span>}
            {tab.hasUnsavedChanges && (
              <span title="Not saved yet" className="inline-block h-2 w-2 rounded-full bg-amber-500 align-middle">
                <span className="sr-only">(not saved yet)</span>
              </span>
            )}
          </button>
        ))}
      </div>
    </div>
  );
}
