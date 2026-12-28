import { zodResolver } from "@hookform/resolvers/zod";
import { useFieldArray, useForm } from "react-hook-form";
import { z } from "zod";
import { FormShell } from "@/components/form/FormShell";
import { Repeater } from "@/components/form/Repeater";
import { Input } from "@/components/ui/Input";
import type { PackageDeparture } from "@/types/package";
import { optionalNumber } from "./packageForms";

const schema = z.object({
  departures: z
    .array(
      z.object({
        startDate: z.iso.date("Choose a date"),
        price: z.number("Enter a price").positive("Must be more than 0").max(1_000_000).multipleOf(0.01, "Use at most 2 decimals").nullable(),
        spotsLeft: z.number("Enter a number").int("Enter a whole number").min(0, "Must be 0 or more").max(999, "Must be 999 or less"),
      }),
    )
    .max(300, "Use at most 300 dates")
    .superRefine((departures, context) => {
      departures.forEach(({ startDate }, index) => {
        if (startDate && departures.findIndex((other) => other.startDate === startDate) < index) {
          context.addIssue({ code: "custom", path: [index, "startDate"], message: "This date is already in the list" });
        }
      });
    }),
});

type FormValues = z.infer<typeof schema>;

interface PackageDeparturesFormProps {
  defaultValues: PackageDeparture[];
  /** Shown as the price of dates without their own. */
  packagePrice: number;
  onSubmit: (departures: PackageDeparture[]) => Promise<boolean>;
}

export function PackageDeparturesForm({ defaultValues, packagePrice, onSubmit }: PackageDeparturesFormProps) {
  const form = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: { departures: defaultValues.map(({ startDate, price, spotsLeft }) => ({ startDate, price, spotsLeft })) },
  });
  const { register, control, formState: { errors } } = form;
  const { fields, append, remove } = useFieldArray({ control, name: "departures" });

  return (
    <FormShell form={form} onSubmit={({ departures }) => onSubmit(departures)} submitLabel="Save Dates">
      <Repeater
        label="Group departures"
        description="The end date is worked out from the number of days. Past dates stay here but don’t show on the website. A date with 0 places shows as sold out."
        fields={fields}
        onAdd={() => append({ startDate: "", price: null, spotsLeft: 10 })}
        onRemove={remove}
        addLabel="+ Add Date"
        emptyMessage="No dates yet."
        renderRow={(_, index) => {
          const error = errors.departures?.[index];
          return (
            <div className="grid gap-3 sm:grid-cols-3">
              <Input id={`departure-${index}-date`} label="Start date" type="date" required error={error?.startDate?.message} {...register(`departures.${index}.startDate`)} />
              <Input
                id={`departure-${index}-price`}
                label="Price per person (US$)"
                type="number"
                step="0.01"
                placeholder={`${packagePrice} (package price)`}
                error={error?.price?.message}
                {...register(`departures.${index}.price`, optionalNumber)}
              />
              <Input
                id={`departure-${index}-spots`}
                label="Places left"
                type="number"
                required
                error={error?.spotsLeft?.message}
                {...register(`departures.${index}.spotsLeft`, { valueAsNumber: true })}
              />
            </div>
          );
        }}
      />
      {errors.departures?.root && <p className="text-xs text-red-600">{errors.departures.root.message}</p>}
    </FormShell>
  );
}
