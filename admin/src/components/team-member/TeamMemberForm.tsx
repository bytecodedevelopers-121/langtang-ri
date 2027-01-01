import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Input } from "@/components/ui/Input";
import { Checkbox } from "@/components/ui/Checkbox";
import { FormSection } from "@/components/form/FormSection";
import { FormShell } from "@/components/form/FormShell";
import { RichTextField } from "@/components/form/RichTextField";
import { MediaUrlField } from "@/components/media/MediaUrlField";
import { richTextField } from "@/lib/richText";
import type { TeamMember, TeamMemberFormValues } from "@/types/team-member";

const schema = z.object({
  name: z.string().trim().min(1, "Name is required").max(255),
  position: z.string().trim().min(1, "Position is required").max(255),
  bio: richTextField(5000),
  photoUrl: z.string(),
  isActive: z.boolean(),
});

type FormValues = z.infer<typeof schema>;

interface TeamMemberFormProps {
  defaultValues?: TeamMember;
  onSubmit: (data: TeamMemberFormValues) => Promise<boolean>;
  submitLabel: string;
}

export function TeamMemberForm({ defaultValues, onSubmit, submitLabel }: TeamMemberFormProps) {
  const form = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      name: defaultValues?.name ?? "",
      position: defaultValues?.position ?? "",
      bio: defaultValues?.bio ?? "",
      photoUrl: defaultValues?.photoUrl ?? "",
      isActive: defaultValues?.isActive ?? true,
    },
  });
  const { register, control, formState: { errors } } = form;

  // Null, not undefined, so clearing a bio or photo is saved.
  const submit = (values: FormValues) => onSubmit({ ...values, bio: values.bio || null, photoUrl: values.photoUrl || null });

  return (
    <FormShell form={form} onSubmit={submit} submitLabel={submitLabel}>
        <FormSection title="Details" columns={2}>
          <Input id="name" label="Name" required error={errors.name?.message} {...register("name")} />
          <Input id="position" label="Position" required error={errors.position?.message} {...register("position")} />
          <div className="sm:col-span-2">
            <Controller
              name="photoUrl"
              control={control}
              render={({ field }) => (
                <MediaUrlField
                  label="Photo"
                  hint="Portrait, at least 550 × 660 px, with the face near the middle."
                  value={field.value}
                  onChange={field.onChange}
                  error={errors.photoUrl?.message}
                  folder="team"
                />
              )}
            />
          </div>
          <div className="sm:col-span-2">
            <RichTextField control={control} name="bio" label="Bio" minHeight={180} />
          </div>
          <Checkbox label="Show on the website" {...register("isActive")} />
        </FormSection>
    </FormShell>
  );
}
