import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Input } from "@/components/ui/Input";
import { Checkbox } from "@/components/ui/Checkbox";
import { FormSection } from "@/components/form/FormSection";
import { FormShell } from "@/components/form/FormShell";
import { MediaUrlField } from "@/components/media/MediaUrlField";
import type { Activity, ActivityFormValues } from "@/types/activity";

const schema = z.object({
  name: z.string().trim().min(1, "Name is required").max(100),
  imageUrl: z.string(),
  isActive: z.boolean(),
});

type FormValues = z.infer<typeof schema>;

interface ActivityFormProps {
  defaultValues?: Activity;
  onSubmit: (data: ActivityFormValues) => Promise<boolean>;
  submitLabel: string;
}

export function ActivityForm({ defaultValues, onSubmit, submitLabel }: ActivityFormProps) {
  const form = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      name: defaultValues?.name ?? "",
      imageUrl: defaultValues?.imageUrl ?? "",
      isActive: defaultValues?.isActive ?? true,
    },
  });
  const { register, control, formState: { errors } } = form;

  // Null, not undefined, so clearing the photo is saved.
  const submit = (values: FormValues) => onSubmit({ ...values, imageUrl: values.imageUrl || null });

  return (
    <FormShell form={form} onSubmit={submit} submitLabel={submitLabel}>
        <FormSection title="Details" columns={2}>
          <Input id="name" label="Name" required error={errors.name?.message} {...register("name")} />
          <div className="sm:col-span-2">
            <Controller
              name="imageUrl"
              control={control}
              render={({ field }) => (
                <MediaUrlField
                  label="Photo"
                  hint="Square, at least 460 × 460 px. The five original activities use a built-in photo until you add one."
                  value={field.value}
                  onChange={field.onChange}
                  error={errors.imageUrl?.message}
                  folder="activities"
                />
              )}
            />
          </div>
          <Checkbox label="Show on the website" {...register("isActive")} />
        </FormSection>
    </FormShell>
  );
}
