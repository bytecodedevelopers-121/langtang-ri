import { zodResolver } from "@hookform/resolvers/zod";
import { useState } from "react";
import { Controller, useFieldArray, useForm } from "react-hook-form";
import { z } from "zod";
import { FormShell } from "@/components/form/FormShell";
import { Repeater } from "@/components/form/Repeater";
import { RichTextEditor } from "@/components/form/RichTextEditor";
import { RowTitle } from "@/components/form/RowTitle";
import { Input } from "@/components/ui/Input";
import { isRichTextEmpty, richTextField } from "@/lib/richText";
import type { DetailsFormProps } from "./packageForms";

/** Matches the limits in backend/src/modules/package/dto/package-details.dto.ts. */
const schema = z.object({
  knowBefore: z
    .array(
      z.object({
        title: z.string().trim().min(1, "Title is required").max(120, "Use at most 120 characters"),
        text: richTextField(10_000).refine((html) => !isRichTextEmpty(html), "Text is required"),
      }),
    )
    .max(30, "Use at most 30 topics"),
});

type FormValues = z.infer<typeof schema>;

export function PackageKnowBeforeForm({ defaultValues: saved, onSubmit }: DetailsFormProps) {
  const form = useForm<FormValues>({ resolver: zodResolver(schema), defaultValues: { knowBefore: saved?.knowBefore ?? [] } });
  const { register, control, formState: { errors } } = form;
  const { fields, append, remove, move } = useFieldArray({ control, name: "knowBefore" });
  const [openRows, setOpenRows] = useState<number[]>([]);

  return (
    <FormShell form={form} onSubmit={onSubmit} submitLabel="Save Know Before You Go">
      <Repeater
        label="Topics"
        description="For longer texts, with headings and tables. For example Best Time, Difficulty, or Required Permits. Travellers open them one by one under Know Before You Go on the website."
        fields={fields}
        onAdd={() => append({ title: "", text: "" })}
        onRemove={remove}
        onMove={move}
        removeWarning={(index) => `Topic ${index + 1} goes, with everything written in it.`}
        addLabel="+ Add Topic"
        emptyMessage="No topics yet. The website leaves this part out."
        openRows={openRows}
        onOpenRowsChange={setOpenRows}
        renderTitle={(index) => <RowTitle control={control} name={`knowBefore.${index}.title`} />}
        renderRow={(_, index) => {
          const error = errors.knowBefore?.[index];
          return (
            <div className="space-y-3">
              <Input id={`know-${index}-title`} label="Title" required error={error?.title?.message} {...register(`knowBefore.${index}.title`)} />
              <div>
                <p className="mb-1.5 text-sm font-medium text-gray-700">Text</p>
                {/* The full editor is heavy, so only open topics have one. */}
                {openRows.includes(index) && (
                  <Controller
                    control={control}
                    name={`knowBefore.${index}.text`}
                    render={({ field }) => <RichTextEditor value={field.value} onChange={field.onChange} placeholder="Use Heading 3 for the parts of a topic." />}
                  />
                )}
                {error?.text && <p data-form-error className="mt-1.5 text-xs text-red-600">{error.text.message}</p>}
              </div>
            </div>
          );
        }}
      />
      {errors.knowBefore?.root && <p data-form-error className="text-xs text-red-600">{errors.knowBefore.root.message}</p>}
    </FormShell>
  );
}
