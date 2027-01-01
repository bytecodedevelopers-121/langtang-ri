import { useState } from "react";
import { PageCard } from "@/components/layout/PageCard";
import { TableActions } from "@/components/table/TableActions";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { usePermission } from "@/hooks/usePermission";
import { useRecordPayment, useRemovePayment } from "@/hooks/queries/useBookings";
import type { useSave } from "@/hooks/useSave";
import { formatDay } from "@/lib/formatDate";
import { formatMoney } from "@/lib/money";
import { PAYMENT_METHODS, PAYMENT_STATES, type BookingDetails, type BookingPayment } from "@/types/booking";
import { RecordPaymentForm } from "./RecordPaymentForm";

const recorder = ({ recordedBy }: BookingPayment) =>
  recordedBy && ([recordedBy.firstName, recordedBy.lastName].filter(Boolean).join(" ") || recordedBy.email);

function Line({ label, amount, className = "text-gray-700" }: { label: string; amount: number; className?: string }) {
  return (
    <div className={`flex justify-between gap-4 py-1.5 text-sm ${className}`}>
      <span className="min-w-0 break-words">{label}</span>
      <span className="shrink-0 tabular-nums">{amount < 0 ? `− ${formatMoney(-amount)}` : formatMoney(amount)}</span>
    </div>
  );
}

/** What the booking costs, what has been paid, and what is still owed. */
export function BookingPayments({ booking, save }: { booking: BookingDetails; save: ReturnType<typeof useSave>["save"] }) {
  const canRecord = usePermission("create:payment");
  const canRemove = usePermission("delete:payment");
  const record = useRecordPayment(booking.id);
  const remove = useRemovePayment(booking.id);
  const [isAdding, setIsAdding] = useState(false);
  const [removing, setRemoving] = useState<BookingPayment | null>(null);
  const { charges, payments, total, amountPaid, balance, paymentState, paymentChoice, depositPercent, payNow } = booking;

  return (
    <PageCard>
      <div className="mb-3 flex items-center justify-between gap-3">
        <h2 className="text-base font-semibold text-gray-900">Payments</h2>
        <Badge {...PAYMENT_STATES[paymentState]} />
      </div>

      {charges.map(({ label, amount }) => <Line key={label} label={label} amount={amount} />)}
      <div className="mt-2 border-t border-gray-200 pt-2">
        <Line label="Total" amount={total} className="font-semibold text-gray-900" />
        <span aria-hidden="true" className="my-1.5 block h-1.5 overflow-hidden rounded-full bg-gray-200">
          <span className="block h-full rounded-full bg-green-600 transition-[width] duration-300" style={{ width: `${total > 0 ? Math.min(100, (amountPaid / total) * 100) : 0}%` }} />
        </span>
        <Line label="Paid" amount={amountPaid} />
        <Line label="Still owed" amount={balance} className={balance > 0 ? "font-semibold text-red-700" : "font-semibold text-green-700"} />
      </div>
      {amountPaid === 0 && (
        <p className="mt-1 text-xs text-gray-500">
          On the website they chose to pay {paymentChoice === "FULL" ? "the full amount" : `a ${depositPercent ? `${depositPercent}% ` : ""}deposit of ${formatMoney(payNow)}`}. Nothing was charged.
        </p>
      )}

      {payments.length > 0 && (
        <ul className="mt-5 divide-y divide-gray-100 rounded-lg border border-gray-200" aria-label="Payments received">
          {payments.map((payment) => (
            <li key={payment.id} className="flex items-start gap-3 px-3 py-2.5 text-sm">
              <div className="min-w-0 flex-1">
                <p className="text-gray-900">{formatDay(payment.paidAt)} · {PAYMENT_METHODS[payment.method]}{payment.reference && ` · ${payment.reference}`}</p>
                {payment.note && <p className="mt-0.5 break-words whitespace-pre-line text-gray-600">{payment.note}</p>}
                {recorder(payment) && <p className="mt-0.5 text-xs text-gray-500">Recorded by {recorder(payment)}</p>}
              </div>
              <span className="font-medium text-gray-900 tabular-nums">{formatMoney(payment.amount)}</span>
              {canRemove && <TableActions onDelete={() => setRemoving(payment)} />}
            </li>
          ))}
        </ul>
      )}

      {canRecord && balance > 0 && (
        <div className="mt-5">
          {isAdding ? (
            <RecordPaymentForm balance={balance} onSubmit={save(record.mutateAsync)} onCancel={() => setIsAdding(false)} />
          ) : (
            <Button onClick={() => setIsAdding(true)}>+ Record a payment</Button>
          )}
        </div>
      )}

      <ConfirmDialog
        isOpen={!!removing}
        title="Remove payment"
        message={removing ? `Remove the ${formatMoney(removing.amount)} received on ${formatDay(removing.paidAt)}? Use this for one recorded by mistake. It doesn't refund anyone.` : ""}
        confirmLabel="Remove"
        onConfirm={async () => {
          if (removing) await save(remove.mutateAsync)(removing.id);
          setRemoving(null);
        }}
        onCancel={() => setRemoving(null)}
        isLoading={remove.isPending}
      />
    </PageCard>
  );
}
