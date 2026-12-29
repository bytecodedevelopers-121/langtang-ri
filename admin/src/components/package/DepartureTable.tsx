import { CalendarClock, Copy, Pencil, Trash2 } from "lucide-react";
import { Link } from "react-router-dom";
import { Badge } from "@/components/ui/Badge";
import { PATHS } from "@/constants/PATHS";
import { usePermission } from "@/hooks/usePermission";
import { DEPARTURE_STATUS, addDays, type DepartureStatus } from "@/lib/departureStatus";
import { formatDay } from "@/lib/formatDate";
import { formatMoney } from "@/lib/money";
import type { PackageDeparture } from "@/types/package";
import { cn } from "@/utils";

export interface DepartureRow extends PackageDeparture {
  /** Its place in the form. */
  index: number;
  booked: number;
  waiting: number;
  status: DepartureStatus;
}

interface DepartureTableProps {
  rows: DepartureRow[];
  packageId: string;
  durationDays: number;
  usualPrice: string;
  onEdit: (row: DepartureRow) => void;
  onCopy: (row: DepartureRow) => void;
  onRemove: (row: DepartureRow) => void;
}

const weekday = (day: string) => new Intl.DateTimeFormat("en-GB", { weekday: "short", timeZone: "UTC" }).format(new Date(day));
const action = "rounded-md p-1.5 text-gray-500 transition-colors hover:bg-gray-100 hover:text-gray-800";
// On a phone each row becomes a card, with the name of the column before the value.
const cell = "max-md:flex max-md:items-center max-md:justify-between max-md:gap-4 md:px-4 md:py-3";
const cellName = "text-xs text-gray-500 md:hidden";

export function DepartureTable({ rows, packageId, durationDays, usualPrice, onEdit, onCopy, onRemove }: DepartureTableProps) {
  const canSeeBookings = usePermission("read:booking");

  return (
    <div className="overflow-hidden rounded-lg md:border md:border-gray-200">
      <table className="w-full text-left text-sm max-md:block">
        <thead className="border-b border-gray-200 bg-gray-50 text-xs font-medium text-gray-500 max-md:hidden">
          <tr>
            {["Dates", "Places", "Price per person", "Status"].map((name) => <th key={name} scope="col" className="px-4 py-2.5 font-medium">{name}</th>)}
            <th scope="col" className="px-4 py-2.5 text-right font-medium">Actions</th>
          </tr>
        </thead>
        <tbody className="divide-gray-100 max-md:block max-md:space-y-3 md:divide-y">
          {rows.map((row) => {
            const { startDate, spotsLeft, price, booked, waiting, status } = row;
            const total = booked + spotsLeft;
            const { label, variant, bar } = DEPARTURE_STATUS[status];
            const name = formatDay(startDate);
            return (
              <tr key={startDate} className={cn("transition-colors hover:bg-gray-50/70 max-md:block max-md:space-y-2.5 max-md:rounded-lg max-md:border max-md:border-gray-200 max-md:p-3", status === "completed" && "text-gray-500")}>
                <td className={cn(cell, "max-md:items-start")}>
                  <div>
                    <p className={cn("font-medium whitespace-nowrap", status !== "completed" && "text-gray-900")}>{name}</p>
                    <p className="text-xs whitespace-nowrap text-gray-500">{weekday(startDate)} · ends {formatDay(addDays(startDate, durationDays - 1))}</p>
                  </div>
                  <span className="md:hidden"><Badge label={label} variant={variant} /></span>
                </td>
                <td className={cell}>
                  <span className={cellName}>Places</span>
                  <div className="w-44 max-w-full">
                    <p className="flex justify-between gap-2 text-xs tabular-nums">
                      <span>{booked} of {total} booked</span>
                      <span className="font-medium">{spotsLeft} left</span>
                    </p>
                    <span aria-hidden="true" className="mt-1.5 block h-1.5 overflow-hidden rounded-full bg-gray-200">
                      <span className={cn("block h-full rounded-full transition-[width] duration-300", bar)} style={{ width: `${total > 0 ? (booked / total) * 100 : 0}%` }} />
                    </span>
                    {waiting > 0 && <p className="mt-1 text-xs font-medium text-amber-700">{waiting} of them waiting for an answer</p>}
                  </div>
                </td>
                <td className={cell}>
                  <span className={cellName}>Price per person</span>
                  <div className="max-md:text-right">
                    <p className="font-medium tabular-nums">{price === null ? usualPrice : formatMoney(price)}</p>
                    <p className="text-xs text-gray-500">{price === null ? "Usual price" : "Own price"}</p>
                  </div>
                </td>
                <td className="max-md:hidden md:px-4 md:py-3"><Badge label={label} variant={variant} /></td>
                <td className="md:px-4 md:py-3">
                  <div className="flex items-center justify-end gap-0.5 max-md:border-t max-md:border-gray-100 max-md:pt-2">
                    {canSeeBookings && booked > 0 && (
                      <Link to={`${PATHS.BOOKINGS}?${new URLSearchParams({ packageId, startDate, date: "group" })}`} aria-label={`Bookings for ${name}`} title="See bookings" className={action}>
                        <CalendarClock className="h-4 w-4" />
                      </Link>
                    )}
                    <button type="button" aria-label={`Edit ${name}`} title="Edit" onClick={() => onEdit(row)} className={action}><Pencil className="h-4 w-4" /></button>
                    <button type="button" aria-label={`Copy ${name}`} title="Copy to another date" onClick={() => onCopy(row)} className={action}><Copy className="h-4 w-4" /></button>
                    <button type="button" aria-label={`Remove ${name}`} title="Remove" onClick={() => onRemove(row)} className={cn(action, "hover:bg-red-50 hover:text-red-600")}><Trash2 className="h-4 w-4" /></button>
                  </div>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
