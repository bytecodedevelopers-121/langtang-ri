import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Input } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";
import { Checkbox } from "@/components/ui/Checkbox";
import { FormSection } from "@/components/form/FormSection";
import { FormShell } from "@/components/form/FormShell";
import { MediaUrlField } from "@/components/media/MediaUrlField";
import { COMPANY_DOCUMENT_TYPES, type CompanyDocument, type CompanyDocumentFormValues, type CompanyDocumentType } from "@/types/company-document";

const schema = z.object({
  type: z.enum(["DOCUMENT", "AWARD"]),
  title: z.string().trim().min(1, "Title is required"),
  imageUrl: z.string().min(1, "Add an image"),
  isActive: z.boolean(),
});

type FormValues = z.infer<typeof schema>;

interface CompanyDocumentFormProps {
  defaultValues?: CompanyDocument;
  /** Preselected page for a new entry. */
  defaultType?: CompanyDocumentType;
  onSubmit: (data: CompanyDocumentFormValues) => Promise<boolean>;
  submitLabel: string;
}

export function CompanyDocumentForm({ defaultValues, defaultType = "DOCUMENT", onSubmit, submitLabel }: CompanyDocumentFormProps) {
  const form = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      type: defaultValues?.type ?? defaultType,
      title: defaultValues?.title ?? "",
      imageUrl: defaultValues?.imageUrl ?? "",
      isActive: defaultValues?.isActive ?? true,
    },
  });
  const { register, control, formState: { errors } } = form;

  return (
    <FormShell form={form} onSubmit={onSubmit} submitLabel={submitLabel}>
        <FormSection title="Details" columns={2}>
          <Select id="type" label="Show on page" required options={COMPANY_DOCUMENT_TYPES} {...register("type")} />
          <Input label="Title" required error={errors.title?.message} {...register("title")} />
          <div className="sm:col-span-2">
            <Controller
              name="imageUrl"
              control={control}
              render={({ field }) => (
                <MediaUrlField
                  label="Image"
                  hint="Certificates: portrait, about 850 × 1100 px. Awards: landscape, about 1300 × 850 px. Anyone can open and save it, so cover signatures, personal photos and ID or tax numbers before you upload."
                  value={field.value}
                  onChange={field.onChange}
                  error={errors.imageUrl?.message}
                  folder="company-documents"
                />
              )}
            />
          </div>
          <Checkbox label="Show on the website" {...register("isActive")} />
        </FormSection>
    </FormShell>
  );
}
