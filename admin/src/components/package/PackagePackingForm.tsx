import { zodResolver } from "@hookform/resolvers/zod";
import { useFieldArray, useForm } from "react-hook-form";
import { z } from "zod";
import { FormShell } from "@/components/form/FormShell";
import { Repeater } from "@/components/form/Repeater";
import { RichTextField } from "@/components/form/RichTextField";
import { RowTitle } from "@/components/form/RowTitle";
import { Input } from "@/components/ui/Input";
import { fromItems, itemsField, toItems } from "@/lib/listItems";
import { richTextField } from "@/lib/richText";
import type { DetailsFormProps } from "./packageForms";

/** Matches the limits in backend/src/modules/package/dto/package-details.dto.ts. */
const schema = z.object({
  intro: richTextField(2000),
  categories: z
    .array(
      z.object({
        title: z.string().trim().min(1, "Name is required").max(60, "Use at most 60 characters"),
        items: itemsField(40).refine((list) => toItems(list).length > 0, "Add an item, or remove this category"),
      }),
    )
    .max(12, "Use at most 12 categories"),
});

type FormValues = z.infer<typeof schema>;

export function PackagePackingForm({ defaultValues: saved, onSubmit }: DetailsFormProps) {
  const form = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      intro: saved?.packing?.intro ?? "",
      categories: saved?.packing?.categories.map(({ title, items }) => ({ title, items: fromItems(items) })) ?? [],
    },
  });
  const { register, control, formState: { errors } } = form;
  const { fields, append, remove, move } = useFieldArray({ control, name: "categories" });

  return (
    <FormShell
      form={form}
      onSubmit={({ intro, categories }) => onSubmit({ packing: { intro, categories: categories.map(({ title, items }) => ({ title, items: toItems(items) })) } })}
      submitLabel="Save Packing List"
    >
      <RichTextField control={control} name="intro" label="Introduction" hint="Optional. For example what you lend, and what can stay at the hotel." minHeight={64} />
      <Repeater
        label="Categories"
        description="For example Clothing, Footwear, Gear, Documents & Money. Each is a card under Packing List on the website."
        fields={fields}
        onAdd={() => append({ title: "", items: "" })}
        onRemove={remove}
        onMove={move}
        removeWarning={(index) => `Category ${index + 1} goes, with everything in it.`}
        addLabel="+ Add Category"
        emptyMessage="No categories yet."
        renderTitle={(index) => <RowTitle control={control} name={`categories.${index}.title`} />}
        renderRow={(_, index) => (
          <div className="space-y-3">
            <Input id={`packing-${index}-title`} label="Name" required error={errors.categories?.[index]?.title?.message} {...register(`categories.${index}.title`)} />
            <RichTextField control={control} name={`categories.${index}.items`} label="Items" hint="One on each line. You can paste a whole list." isList />
          </div>
        )}
      />
      {errors.categories?.root && <p data-form-error className="text-xs text-red-600">{errors.categories.root.message}</p>}
    </FormShell>
  );
}
