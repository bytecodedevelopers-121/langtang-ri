import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Input } from "@/components/ui/Input";
import { Checkbox } from "@/components/ui/Checkbox";
import { FormSection } from "@/components/form/FormSection";
import { FormShell } from "@/components/form/FormShell";
import { MediaUrlField } from "@/components/media/MediaUrlField";
import type { Destination, DestinationFormValues } from "@/types/destination";

const schema = z.object({
  name: z.string().trim().min(1, "Name is required").max(100),
  tagline: z.string().trim().max(255),
  imageUrl: z.string(),
  isActive: z.boolean(),
});

type FormValues = z.infer<typeof schema>;

interface DestinationFormProps {
  defaultValues?: Destination;
  onSubmit: (data: DestinationFormValues) => Promise<boolean>;
  submitLabel: string;
}

export function DestinationForm({ defaultValues, onSubmit, submitLabel }: DestinationFormProps) {
  const form = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      name: defaultValues?.name ?? "",
      tagline: defaultValues?.tagline ?? "",
      imageUrl: defaultValues?.imageUrl ?? "",
      isActive: defaultValues?.isActive ?? true,
    },
  });
  const { register, control, formState: { errors } } = form;

  // Null, not undefined, so clearing a tagline or photo is saved.
  const submit = (values: FormValues) => onSubmit({ ...values, tagline: values.tagline || null, imageUrl: values.imageUrl || null });

  return (
    <FormShell form={form} onSubmit={submit} submitLabel={submitLabel}>
        <FormSection title="Details" columns={2}>
          <Input id="name" label="Name" required error={errors.name?.message} {...register("name")} />
          <Input id="tagline" label="Tagline" placeholder="e.g. Treks, tours and expeditions" error={errors.tagline?.message} {...register("tagline")} />
          <div className="sm:col-span-2">
            <Controller
              name="imageUrl"
              control={control}
              render={({ field }) => (
                <MediaUrlField
                  label="Photo"
                  hint="Portrait, at least 860 × 1270 px. Nepal, Tibet and Bhutan use a built-in photo until you add one."
                  value={field.value}
                  onChange={field.onChange}
                  error={errors.imageUrl?.message}
                  folder="destinations"
                />
              )}
            />
          </div>
          <Checkbox label="Show on the website" {...register("isActive")} />
        </FormSection>
    </FormShell>
  );
}
