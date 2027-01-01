import type { ReactNode } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useFieldArray, useForm } from "react-hook-form";
import { FormShell } from "@/components/form/FormShell";
import { Repeater } from "@/components/form/Repeater";
import { PageCard } from "@/components/layout/PageCard";
import { Checkbox } from "@/components/ui/Checkbox";
import { Input } from "@/components/ui/Input";
import type { BookingOptions, BookingOptionsChanges } from "@/types/bookingOptions";
import { bookingOptionsSchema, toChanges, toValues } from "./bookingOptionsForm";

interface BookingOptionsFormProps {
  options: BookingOptions;
  onSubmit: (changes: BookingOptionsChanges) => Promise<boolean>;
  /** Shown just above the save button. */
  children?: ReactNode;
}

const number = { valueAsNumber: true };

export function BookingOptionsForm({ options, onSubmit, children }: BookingOptionsFormProps) {
  const form = useForm({ resolver: zodResolver(bookingOptionsSchema), defaultValues: toValues(options) });
  const { register, control, formState: { errors } } = form;
  const deposits = useFieldArray({ control, name: "deposits" });
  const tooManyDeposits = errors.deposits?.root?.message ?? errors.deposits?.message;

  return (
    <PageCard>
      <FormShell form={form} onSubmit={(values) => onSubmit(toChanges(values))} submitLabel="Save Booking Options">
        <section aria-label="Bookings on the website">
          <p className="mb-4 text-sm text-gray-600">These apply to every package. What a trip costs, also for groups, is set in the package itself, under Prices & dates, and so are its paid add-ons, under Included & add-ons. Promo codes are under Coupons.</p>
          <Checkbox id="is-open" label="Take bookings on the website" {...register("isOpen")} />
          <p className="mt-1 ml-6 text-xs text-gray-500">When this is off, the Book Now buttons lead to your contact page.</p>
          <div className="mt-5 grid gap-4 sm:grid-cols-2">
            <Input id="max-travelers" type="number" label="Largest group" required hint="Bigger groups are asked to contact you." error={errors.maxTravelers?.message} {...register("maxTravelers", number)} />
            <Input id="card-fee" type="number" step="0.01" label="Card fee (%)" required hint="Added to the first payment. Use 0 for no fee." error={errors.cardFeePercent?.message} {...register("cardFeePercent", number)} />
          </div>
        </section>

        <section aria-label="Deposits" className="border-t border-gray-100 pt-6">
          <Repeater
            label="Deposits"
            description="Travellers choose one of these, or pay in full. Make sure your Terms & Conditions name the same percentages."
            fields={deposits.fields}
            onAdd={() => deposits.append({ percent: NaN })}
            onRemove={deposits.remove}
            addLabel="+ Add Deposit"
            emptyMessage="No deposits. Travellers can only pay in full."
            renderRow={(_, index) => (
              <Input id={`deposit-${index}`} type="number" label="Percent of the total" required error={errors.deposits?.[index]?.percent?.message} {...register(`deposits.${index}.percent`, number)} />
            )}
          />
          {tooManyDeposits && <p role="alert" className="mt-2 text-xs text-red-600">{tooManyDeposits}</p>}
        </section>

        {children}
      </FormShell>
    </PageCard>
  );
}
