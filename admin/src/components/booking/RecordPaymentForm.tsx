import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";
import { Textarea } from "@/components/ui/Textarea";
import { today } from "@/lib/formatDate";
import { formatMoney } from "@/lib/money";
import { PAYMENT_METHODS, type NewPayment, type PaymentMethod } from "@/types/booking";

const METHODS = Object.keys(PAYMENT_METHODS) as [PaymentMethod, ...PaymentMethod[]];

interface RecordPaymentFormProps {
  /** What is still owed: the most that can be recorded. */
  balance: number;
  onSubmit: (payment: NewPayment) => Promise<boolean>;
  onCancel: () => void;
}

/** For money received by bank transfer, cash and so on. It doesn't charge anyone. */
export function RecordPaymentForm({ balance, onSubmit, onCancel }: RecordPaymentFormProps) {
  const schema = z.object({
    amount: z
      .number("Enter an amount")
      .positive("Must be more than 0")
      .max(balance, `Only ${formatMoney(balance)} is still owed`)
      .multipleOf(0.01, "Use at most 2 decimals"),
    method: z.enum(METHODS),
    paidAt: z.iso.date("Choose a date").refine((date) => date <= today(), "This date is in the future"),
    reference: z.string().trim().max(120, "Keep it under 120 characters"),
    note: z.string().trim().max(500, "Keep it under 500 characters"),
  });
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(schema),
    defaultValues: { amount: balance, method: "BANK_TRANSFER" as PaymentMethod, paidAt: today(), reference: "", note: "" },
  });

  return (
    <form
      noValidate
      className="space-y-4 rounded-lg border border-gray-200 p-4"
      onSubmit={handleSubmit(async (values) => {
        if (await onSubmit({ ...values, reference: values.reference || null, note: values.note || null })) onCancel();
      })}
    >
      <div className="grid gap-4 sm:grid-cols-2">
        <Input id="payment-amount" type="number" step="0.01" label="Amount (US$)" required hint={`${formatMoney(balance)} is still owed. Leave out any card fee.`} error={errors.amount?.message} {...register("amount", { valueAsNumber: true })} />
        <Select id="payment-method" label="Paid by" options={METHODS.map((value) => ({ value, label: PAYMENT_METHODS[value] }))} {...register("method")} />
        <Input id="payment-date" type="date" label="Date received" required error={errors.paidAt?.message} {...register("paidAt")} />
        <Input id="payment-reference" label="Receipt or transaction number" error={errors.reference?.message} {...register("reference")} />
      </div>
      <Textarea id="payment-note" label="Note" hint="Only staff see this." rows={2} error={errors.note?.message} {...register("note")} />
      <div className="flex justify-end gap-2">
        <Button variant="secondary" onClick={onCancel}>Cancel</Button>
        <Button type="submit" isLoading={isSubmitting}>Record Payment</Button>
      </div>
    </form>
  );
}
