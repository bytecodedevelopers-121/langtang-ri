import { zodResolver } from "@hookform/resolvers/zod";
import { Percent, Tag } from "lucide-react";
import { Link } from "react-router-dom";
import { useFieldArray, useForm, useWatch } from "react-hook-form";
import { z } from "zod";
import { FormShell } from "@/components/form/FormShell";
import { Repeater } from "@/components/form/Repeater";
import { SideColumn, SidePanel } from "@/components/form/SideColumn";
import { Badge } from "@/components/ui/Badge";
import { Input } from "@/components/ui/Input";
import { PATHS } from "@/constants/PATHS";
import { formatMoney } from "@/lib/money";
import type { GroupPrice } from "@/types/package";
import { optionalNumber } from "./packageForms";

/** Matches the limits in backend/src/modules/package/dto/package-details.dto.ts. */
const MOST_PEOPLE = 50;
const people = z.number("Enter a number").int("Enter a whole number").min(1, "Must be 1 or more").max(MOST_PEOPLE, `Must be ${MOST_PEOPLE} or less`);
const price = z.number("Enter a price").positive("Must be more than 0").max(1_000_000).multipleOf(0.01, "Use at most 2 decimals");

const schema = z.object({
  groupPrices: z
    .array(z.object({ minPeople: people, maxPeople: people, price, offerPrice: price.nullable() }))
    .max(20, "Use at most 20 group sizes")
    .superRefine((rows, context) => {
      rows.forEach((row, index) => {
        const fail = (field: keyof GroupPrice, message: string) => context.addIssue({ code: "custom", path: [index, field], message });
        const previous = rows[index - 1];
        if (previous && row.minPeople !== previous.maxPeople + 1) fail("minPeople", `Must be ${previous.maxPeople + 1}, to follow the row above`);
        if (row.maxPeople < row.minPeople) fail("maxPeople", "Must be at least the number before it");
        if (row.offerPrice !== null && row.offerPrice >= row.price) fail("offerPrice", "Must be less than the price");
      });
    }),
});

type FormValues = z.infer<typeof schema>;

const priceNow = ({ price, offerPrice }: GroupPrice) => offerPrice ?? price;

const sizeOf = ({ minPeople, maxPeople }: GroupPrice) => {
  const from = minPeople || "–";
  return minPeople === maxPeople ? `${from} ${maxPeople === 1 ? "person" : "people"}` : `${from}–${maxPeople || "…"} people`;
};

function PriceSummary({ rows, packagePrice }: { rows: GroupPrice[]; packagePrice: number }) {
  return (
    <ul className="divide-y divide-gray-200">
      {rows.map((row, index) => {
        const rate = priceNow(row);
        const saving = Math.round((1 - rate / packagePrice) * 100);
        return (
          <li key={index} className="flex items-center justify-between gap-3 py-2 text-sm first:pt-0 last:pb-0">
            <span className="text-gray-600">{sizeOf(row)}</span>
            <span className="flex items-center gap-2">
              {saving > 0 && <Badge label={`${saving}% less`} variant="green" size="sm" />}
              {saving < 0 && <Badge label={`${-saving}% more`} variant="yellow" size="sm" />}
              <span className="font-semibold text-gray-900 tabular-nums">{rate > 0 ? formatMoney(rate) : "–"}</span>
            </span>
          </li>
        );
      })}
    </ul>
  );
}

interface PackageGroupPricesFormProps {
  defaultValues: GroupPrice[];
  /** What a group smaller than the first row pays. */
  packagePrice: number;
  onSubmit: (groupPrices: GroupPrice[]) => Promise<boolean>;
}

export function PackageGroupPricesForm({ defaultValues, packagePrice, onSubmit }: PackageGroupPricesFormProps) {
  const form = useForm<FormValues>({ resolver: zodResolver(schema), defaultValues: { groupPrices: defaultValues } });
  const { register, control, formState: { errors } } = form;
  const { fields, append, remove } = useFieldArray({ control, name: "groupPrices" });
  const rows = useWatch({ control, name: "groupPrices" });

  const addRow = () => {
    const last = rows.at(-1);
    const minPeople = last ? (last.maxPeople || 0) + 1 : 1;
    append({ minPeople, maxPeople: minPeople, price: last ? Number.NaN : packagePrice, offerPrice: null });
  };

  return (
    <FormShell form={form} onSubmit={({ groupPrices }) => onSubmit(groupPrices)} submitLabel="Save Group Prices">
      <SideColumn
        side={
          <>
            <SidePanel title="What travellers pay" icon={Tag} description={rows.length === 0 ? `Everyone pays the package price of ${formatMoney(packagePrice)}, less any group discount.` : `Compared with the package price of ${formatMoney(packagePrice)}.`}>
              {rows.length > 0 && <PriceSummary rows={rows} packagePrice={packagePrice} />}
            </SidePanel>
            <SidePanel title="Extras and discounts" icon={Percent} description="Add-ons, promo codes and general group discounts are the same for every package. Those group discounts aren’t used here once this package has its own group prices.">
              <Link to={PATHS.BOOKING_OPTIONS} className="text-sm font-medium text-indigo-700 hover:underline">Open booking options</Link>
            </SidePanel>
          </>
        }
      >
      <Repeater
        label="Price by group size"
        description="In US dollars. Smallest group first, with no gaps. A group larger than the last row pays the last row’s price."
        fields={fields}
        onAdd={addRow}
        onRemove={remove}
        addLabel="+ Add Group Size"
        emptyMessage="No group prices yet."
        renderRow={(_, index) => {
          const error = errors.groupPrices?.[index];
          const row = rows[index];
          const previous = rows[index - 1];
          return (
            <>
              <div className="grid gap-3 sm:grid-cols-4">
                <Input id={`group-${index}-min`} label="From (people)" type="number" required error={error?.minPeople?.message} {...register(`groupPrices.${index}.minPeople`, { valueAsNumber: true })} />
                <Input id={`group-${index}-max`} label="To (people)" type="number" required error={error?.maxPeople?.message} {...register(`groupPrices.${index}.maxPeople`, { valueAsNumber: true })} />
                <Input id={`group-${index}-price`} label="Price per person (US$)" type="number" step="0.01" required error={error?.price?.message} {...register(`groupPrices.${index}.price`, { valueAsNumber: true })} />
                <Input id={`group-${index}-offer`} label="Offer price (US$)" type="number" step="0.01" placeholder="No offer" error={error?.offerPrice?.message} {...register(`groupPrices.${index}.offerPrice`, optionalNumber)} />
              </div>
              {row && previous && priceNow(row) > priceNow(previous) && (
                <p className="mt-2 text-xs text-amber-700">Each person pays more here than in the smaller group above. You can save it, but check that it’s right.</p>
              )}
            </>
          );
        }}
      />
      {errors.groupPrices?.root && <p data-form-error className="text-xs text-red-600">{errors.groupPrices.root.message}</p>}
      </SideColumn>
    </FormShell>
  );
}
