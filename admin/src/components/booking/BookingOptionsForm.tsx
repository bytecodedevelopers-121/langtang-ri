import type { ReactNode } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useFieldArray, useForm } from "react-hook-form";
import { FormShell } from "@/components/form/FormShell";
import { Repeater } from "@/components/form/Repeater";
import { PageCard } from "@/components/layout/PageCard";
import { Checkbox } from "@/components/ui/Checkbox";
import { Input } from "@/components/ui/Input";
import { Textarea } from "@/components/ui/Textarea";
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
  const addOns = useFieldArray({ control, name: "addOns" });
  const groupDiscounts = useFieldArray({ control, name: "groupDiscounts" });
  const promoCodes = useFieldArray({ control, name: "promoCodes" });
  const tooMany = (list: "deposits" | "addOns" | "groupDiscounts" | "promoCodes") => {
    const message = errors[list]?.root?.message ?? errors[list]?.message;
    return message && <p role="alert" className="mt-2 text-xs text-red-600">{message}</p>;
  };

  return (
    <PageCard>
      <FormShell form={form} onSubmit={(values) => onSubmit(toChanges(values))} submitLabel="Save Booking Options">
        <section aria-label="Bookings on the website">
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
          {tooMany("deposits")}
        </section>

        <section aria-label="Add-ons" className="border-t border-gray-100 pt-6">
          <Repeater
            label="Add-ons"
            description="Extras a traveller can tick while booking, in this order."
            fields={addOns.fields}
            onAdd={() => addOns.append({ name: "", description: "", price: NaN, perPerson: false })}
            onRemove={addOns.remove}
            onMove={addOns.move}
            addLabel="+ Add Add-on"
            emptyMessage="No add-ons. This step is left out of the booking form."
            renderRow={(_, index) => {
              const error = errors.addOns?.[index];
              return (
                <div className="space-y-3">
                  <div className="grid gap-3 sm:grid-cols-[1fr_10rem]">
                    <Input id={`add-on-${index}-name`} label="Name" required error={error?.name?.message} {...register(`addOns.${index}.name`)} />
                    <Input id={`add-on-${index}-price`} type="number" step="0.01" label="Price (US$)" required error={error?.price?.message} {...register(`addOns.${index}.price`, number)} />
                  </div>
                  <Textarea id={`add-on-${index}-description`} label="Description" rows={2} error={error?.description?.message} {...register(`addOns.${index}.description`)} />
                  <Checkbox id={`add-on-${index}-per-person`} label="Charge for each traveller" {...register(`addOns.${index}.perPerson`)} />
                </div>
              );
            }}
          />
          {tooMany("addOns")}
        </section>

        <section aria-label="Group discounts" className="border-t border-gray-100 pt-6">
          <Repeater
            label="Group discounts"
            description="Taken off the price per person. A group gets the discount for the largest size it reaches."
            fields={groupDiscounts.fields}
            onAdd={() => groupDiscounts.append({ minTravelers: NaN, percent: NaN })}
            onRemove={groupDiscounts.remove}
            addLabel="+ Add Discount"
            emptyMessage="No group discounts. Everyone pays the same price."
            renderRow={(_, index) => {
              const error = errors.groupDiscounts?.[index];
              return (
                <div className="grid gap-3 sm:grid-cols-2">
                  <Input id={`group-${index}-from`} type="number" label="From this many travellers" required error={error?.minTravelers?.message} {...register(`groupDiscounts.${index}.minTravelers`, number)} />
                  <Input id={`group-${index}-percent`} type="number" step="0.01" label="Discount (%)" required error={error?.percent?.message} {...register(`groupDiscounts.${index}.percent`, number)} />
                </div>
              );
            }}
          />
          {tooMany("groupDiscounts")}
        </section>

        <section aria-label="Promo codes" className="border-t border-gray-100 pt-6">
          <Repeater
            label="Promo codes"
            description="Taken off the whole trip, add-ons included. The website never shows them. Remove a code to stop it working."
            fields={promoCodes.fields}
            onAdd={() => promoCodes.append({ code: "", percent: NaN })}
            onRemove={promoCodes.remove}
            addLabel="+ Add Code"
            emptyMessage="No promo codes. The booking form doesn’t ask for one."
            renderRow={(_, index) => {
              const error = errors.promoCodes?.[index];
              return (
                <div className="grid gap-3 sm:grid-cols-2">
                  <Input id={`promo-${index}-code`} label="Code" required autoComplete="off" className="uppercase" error={error?.code?.message} {...register(`promoCodes.${index}.code`)} />
                  <Input id={`promo-${index}-percent`} type="number" step="0.01" label="Discount (%)" required error={error?.percent?.message} {...register(`promoCodes.${index}.percent`, number)} />
                </div>
              );
            }}
          />
          {tooMany("promoCodes")}
        </section>
        {children}
      </FormShell>
    </PageCard>
  );
}
