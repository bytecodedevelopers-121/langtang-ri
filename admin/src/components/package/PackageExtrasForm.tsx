import { zodResolver } from "@hookform/resolvers/zod";
import { useFieldArray, useForm, useWatch } from "react-hook-form";
import { z } from "zod";
import { FormShell } from "@/components/form/FormShell";
import { Repeater } from "@/components/form/Repeater";
import { RowTitle } from "@/components/form/RowTitle";
import { Input } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";
import { Textarea } from "@/components/ui/Textarea";
import { formatMoney } from "@/lib/money";
import type { PackageExtra } from "@/types/package";
import { optionalNumber } from "./packageForms";

const CHARGES = [
  { value: "PERSON", label: "For each traveller" },
  { value: "ROOM", label: "For each room" },
  { value: "FLAT", label: "Once per booking" },
];
const UNITS = { PERSON: " / person", ROOM: " / room", FLAT: "" };

/** Matches the limits in backend/src/modules/package/dto/package-details.dto.ts. */
const count = (max: number) => z.number("Enter a number").int("Enter a whole number").min(1, "Must be 1 or more").max(max, `Must be ${max} or less`);
const schema = z.object({
  extras: z
    .array(
      z.object({
        extraId: z.string(),
        name: z.string().trim().min(1, "Enter a name").max(120, "Keep it under 120 characters"),
        description: z.string().trim().max(300, "Keep it under 300 characters"),
        price: z.number("Enter a price").positive("Must be more than 0").max(100_000, "Must be 100,000 or less").multipleOf(0.01, "Use at most 2 decimals"),
        chargeBy: z.enum(["PERSON", "ROOM", "FLAT"]),
        peoplePerRoom: count(20),
        maxQuantity: count(1000).nullable(),
      }),
    )
    .max(20, "Use at most 20 add-ons")
    .superRefine((rows, context) => {
      const seen = new Set<string>();
      rows.forEach(({ name }, index) => {
        const key = name.toLowerCase();
        if (key && seen.has(key)) context.addIssue({ code: "custom", path: [index, "name"], message: "This add-on is already in the list" });
        seen.add(key);
      });
    }),
});

type FormValues = z.infer<typeof schema>;

/** Only has to differ from the package's other add-ons. */
const newId = () => `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;

interface PackageExtrasFormProps {
  defaultValues: PackageExtra[];
  onSubmit: (extras: PackageExtra[]) => Promise<boolean>;
}

/** Paid extras that a traveller can tick while booking this package. */
export function PackageExtrasForm({ defaultValues, onSubmit }: PackageExtrasFormProps) {
  const form = useForm<FormValues>({
    resolver: zodResolver(schema),
    // The form library uses `id` for its own row keys.
    defaultValues: { extras: defaultValues.map(({ id, ...extra }) => ({ ...extra, extraId: id })) },
  });
  const { register, control, setValue, formState: { errors } } = form;
  const { fields, append, remove, move } = useFieldArray({ control, name: "extras" });
  const rows = useWatch({ control, name: "extras" });

  /** A box that is no longer shown must not keep a mistake that stops the save. */
  const resetHidden = (index: number, chargeBy: string) => {
    if (chargeBy !== "ROOM") setValue(`extras.${index}.peoplePerRoom`, 2);
    if (chargeBy === "FLAT") setValue(`extras.${index}.maxQuantity`, null);
  };

  return (
    <FormShell form={form} onSubmit={({ extras }) => onSubmit(extras.map(({ extraId, ...extra }) => ({ ...extra, id: extraId })))} submitLabel="Save Paid Add-Ons">
      <Repeater
        label="Paid add-ons"
        description="Extras for this package only, such as a private porter. They show on its page, and travellers tick them while booking, in this order."
        fields={fields}
        onAdd={() => append({ extraId: newId(), name: "", description: "", price: Number.NaN, chargeBy: "PERSON", peoplePerRoom: 2, maxQuantity: null })}
        onRemove={remove}
        onMove={move}
        addLabel="+ Add Add-on"
        emptyMessage="No add-ons. The website leaves this part out."
        renderTitle={(index) => {
          const row = rows[index];
          return (
            <>
              <RowTitle control={control} name={`extras.${index}.name`} />
              {row && row.price > 0 && <span className="ml-2 whitespace-nowrap text-gray-500">{formatMoney(row.price)}{UNITS[row.chargeBy]}</span>}
            </>
          );
        }}
        renderRow={(_, index) => {
          const error = errors.extras?.[index];
          const chargeBy = rows[index]?.chargeBy;
          return (
            <div className="space-y-4">
              <div className="grid gap-4 sm:grid-cols-[1fr_10rem]">
                <Input id={`extra-${index}-name`} label="Name" required error={error?.name?.message} {...register(`extras.${index}.name`)} />
                <Input id={`extra-${index}-price`} type="number" step="0.01" label="Price (US$)" required error={error?.price?.message} {...register(`extras.${index}.price`, { valueAsNumber: true })} />
              </div>
              <Textarea id={`extra-${index}-description`} label="Description" rows={2} error={error?.description?.message} {...register(`extras.${index}.description`)} />
              <div className="grid gap-4 sm:grid-cols-3">
                <Select id={`extra-${index}-charge`} label="Charged" options={CHARGES} {...register(`extras.${index}.chargeBy`, { onChange: (event) => resetHidden(index, event.target.value) })} />
                {chargeBy === "ROOM" && (
                  <Input id={`extra-${index}-people`} type="number" label="People per room" required hint="5 people at 2 per room pay for 3 rooms." error={error?.peoplePerRoom?.message} {...register(`extras.${index}.peoplePerRoom`, { valueAsNumber: true })} />
                )}
                {chargeBy !== "FLAT" && (
                  <Input id={`extra-${index}-max`} type="number" label="Charge at most" placeholder="No limit" hint={`The most ${chargeBy === "ROOM" ? "rooms" : "travellers"} one booking pays for.`} error={error?.maxQuantity?.message} {...register(`extras.${index}.maxQuantity`, optionalNumber)} />
                )}
              </div>
            </div>
          );
        }}
      />
      {errors.extras?.root && <p data-form-error className="text-xs text-red-600">{errors.extras.root.message}</p>}
    </FormShell>
  );
}
