import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

interface FeeTableProps {
  /** Names the table for screen readers. */
  caption: string;
  columns: { label: string; isText?: boolean }[];
  /** The first cell of each row names it. */
  rows: ReactNode[][];
  isNumbered?: boolean;
  /** Narrower than this, it scrolls sideways with the names staying in view. */
  minWidth: string;
}

export function FeeTable({ caption, columns, rows, isNumbered = false, minWidth }: FeeTableProps) {
  const sticky = "sticky left-0 text-left max-sm:max-w-[150px]";

  return (
    <div role="region" aria-label={caption} tabIndex={0} className="overflow-x-auto rounded-[14px] border border-line bg-white">
      <table className={cn("w-full text-sm", minWidth)}>
        <caption className="sr-only">{caption}</caption>
        <thead>
          <tr className="h-[52px] bg-[#fff4f3] whitespace-nowrap [&>th]:px-4 [&>th]:font-normal lg:[&>th:first-child]:pl-[59px] lg:[&>th:last-child]:pr-[59px]">
            {isNumbered && <th scope="col" className="text-left">S.N.</th>}
            {columns.map(({ label, isText }, index) => (
              <th key={label} scope="col" className={cn(index === 0 ? cn(sticky, "bg-[#fff4f3]") : isText ? "text-left" : "text-right")}>{label}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map(([name, ...cells], row) => (
            <tr key={row} className="h-[54px] border-t border-line [&>*]:px-4 lg:[&>:first-child]:pl-[59px] lg:[&>:last-child]:pr-[59px]">
              {isNumbered && <td className="text-muted">{String(row + 1).padStart(2, "0")}</td>}
              <th scope="row" className={cn(sticky, "bg-white font-semibold text-ink")}>{name}</th>
              {cells.map((cell, index) => (
                <td key={index} className={cn("whitespace-nowrap", !columns[index + 1]?.isText && "text-right tabular-nums")}>{cell}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
