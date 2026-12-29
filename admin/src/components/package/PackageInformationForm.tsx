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

const schema = z.object({
  information: z
    .array(z.object({ title: z.string().trim().min(1, "Title is required").max(60), text: richTextField(3000), points: itemsField(20) }))
    .max(10, "Use at most 10 topics"),
});

type FormValues = z.infer<typeof schema>;

export function PackageInformationForm({ defaultValues: saved, onSubmit }: DetailsFormProps) {
  const form = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: { information: saved?.information.map((topic) => ({ ...topic, points: fromItems(topic.points) })) ?? [] },
  });
  const { register, control, formState: { errors } } = form;
  const { fields, append, remove, move } = useFieldArray({ control, name: "information" });

  return (
    <FormShell form={form} onSubmit={({ information }) => onSubmit({ information: information.map((topic) => ({ ...topic, points: toItems(topic.points) })) })} submitLabel="Save Useful Info">
      <Repeater
        label="Topics"
        description="For example Best Time, Food & Lodging, Permits, Altitude & Insurance. Each is a tab under Useful Information on the website."
        fields={fields}
        onAdd={() => append({ title: "", text: "", points: "" })}
        onRemove={remove}
        onMove={move}
        removeWarning={(index) => `Topic ${index + 1} goes, with everything written in it.`}
        addLabel="+ Add Topic"
        emptyMessage="No topics yet."
        renderTitle={(index) => <RowTitle control={control} name={`information.${index}.title`} />}
        renderRow={(_, index) => (
          <div className="space-y-3">
            <Input id={`information-${index}-title`} label="Title" required error={errors.information?.[index]?.title?.message} {...register(`information.${index}.title`)} />
            <RichTextField control={control} name={`information.${index}.text`} label="Text" />
            <RichTextField control={control} name={`information.${index}.points`} label="Points" hint="Optional. Shown with ticks under the text." minHeight={64} isList />
          </div>
        )}
      />
      {errors.information?.root && <p data-form-error className="text-xs text-red-600">{errors.information.root.message}</p>}
    </FormShell>
  );
}
