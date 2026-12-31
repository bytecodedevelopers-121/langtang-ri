import { zodResolver } from "@hookform/resolvers/zod";
import { useFieldArray, useForm, type UseFormReturn } from "react-hook-form";
import { z } from "zod";
import { FormShell } from "@/components/form/FormShell";
import { Repeater } from "@/components/form/Repeater";
import { RichTextField } from "@/components/form/RichTextField";
import { RowTitle } from "@/components/form/RowTitle";
import { Input } from "@/components/ui/Input";
import { isRichTextEmpty, richTextField } from "@/lib/richText";
import type { DetailsFormProps } from "./packageForms";

/** Matches the limits in backend/src/modules/package/dto/package-details.dto.ts. */
const schema = z.object({
  faqs: z
    .array(
      z.object({
        title: z.string().trim().min(1, "Name is required").max(60, "Use at most 60 characters"),
        items: z
          .array(
            z.object({
              question: z.string().trim().min(1, "Question is required").max(200, "Use at most 200 characters"),
              answer: richTextField(2000).refine((html) => !isRichTextEmpty(html), "Answer is required"),
            }),
          )
          .min(1, "Add a question, or remove this group")
          .max(30, "Use at most 30 questions in a group"),
      }),
    )
    .max(12, "Use at most 12 groups"),
});

type FormValues = z.infer<typeof schema>;

const NEW_QUESTION = { question: "", answer: "" };

export function PackageFaqsForm({ defaultValues: saved, onSubmit }: DetailsFormProps) {
  const form = useForm<FormValues>({ resolver: zodResolver(schema), defaultValues: { faqs: saved?.faqs ?? [] } });
  const { control, formState: { errors } } = form;
  const { fields, append, remove, move } = useFieldArray({ control, name: "faqs" });

  return (
    <FormShell form={form} onSubmit={onSubmit} submitLabel="Save FAQs">
      <Repeater
        label="Groups of questions"
        description="For example Planning & Booking, or Food & Lodging. Each is a tab under Frequently Asked Questions on the website. Search engines read the answers too, so keep them true and up to date."
        fields={fields}
        onAdd={() => append({ title: "", items: [NEW_QUESTION] })}
        onRemove={remove}
        onMove={move}
        removeWarning={(index) => `Group ${index + 1} goes, with every question in it.`}
        addLabel="+ Add Group"
        emptyMessage="No questions yet. The website leaves this part out."
        renderTitle={(index) => <RowTitle control={control} name={`faqs.${index}.title`} />}
        renderRow={(_, index) => <FaqGroup form={form} index={index} />}
      />
      {errors.faqs?.root && <p data-form-error className="text-xs text-red-600">{errors.faqs.root.message}</p>}
    </FormShell>
  );
}

function FaqGroup({ form: { control, register, formState: { errors } }, index: group }: { form: UseFormReturn<FormValues>; index: number }) {
  const { fields, append, remove, move } = useFieldArray({ control, name: `faqs.${group}.items` });
  const error = errors.faqs?.[group];
  const listError = error?.items?.root?.message ?? error?.items?.message;

  return (
    <div className="space-y-4">
      <Input id={`faqs-${group}-title`} label="Group name" required error={error?.title?.message} {...register(`faqs.${group}.title`)} />
      <Repeater
        label="Questions"
        fields={fields}
        onAdd={() => append(NEW_QUESTION)}
        onRemove={remove}
        onMove={move}
        removeWarning={(index) => `Question ${index + 1} goes, with its answer.`}
        addLabel="+ Add Question"
        emptyMessage="No questions in this group yet."
        renderTitle={(index) => <RowTitle control={control} name={`faqs.${group}.items.${index}.question`} />}
        renderRow={(_, index) => (
          <div className="space-y-3">
            <Input id={`faqs-${group}-${index}-question`} label="Question" required error={error?.items?.[index]?.question?.message} {...register(`faqs.${group}.items.${index}.question`)} />
            <RichTextField control={control} name={`faqs.${group}.items.${index}.answer`} label="Answer" />
          </div>
        )}
      />
      {listError && <p data-form-error className="text-xs text-red-600">{listError}</p>}
    </div>
  );
}
