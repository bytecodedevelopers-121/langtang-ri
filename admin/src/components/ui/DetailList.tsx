import type { ReactNode } from "react";

/** Labels with their values. Empty ones are left out. */
export function DetailList({ rows }: { rows: [label: string, value: ReactNode][] }) {
  return (
    <dl className="divide-y divide-gray-100 text-sm">
      {rows
        .filter(([, value]) => value !== null && value !== undefined && value !== "")
        .map(([label, value]) => (
          <div key={label} className="grid gap-x-4 gap-y-0.5 py-2.5 sm:grid-cols-[150px_minmax(0,1fr)]">
            <dt className="text-gray-500">{label}</dt>
            <dd className="break-words whitespace-pre-line text-gray-900">{value}</dd>
          </div>
        ))}
    </dl>
  );
}
