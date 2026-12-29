import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Input } from "@/components/ui/Input";
import { Textarea } from "@/components/ui/Textarea";
import { Select } from "@/components/ui/Select";
import { Checkbox } from "@/components/ui/Checkbox";
import { FormSection } from "@/components/form/FormSection";
import { FormShell } from "@/components/form/FormShell";
import { MediaUrlField } from "@/components/media/MediaUrlField";
import { packageHooks } from "@/hooks/queries/usePackages";
import type { Testimonial, TestimonialFormValues } from "@/types/testimonial";

const schema = z
  .object({
    name: z.string().trim().min(1, "Name is required").max(255),
    role: z.string().trim().min(1, "Enter a country or role, such as Traveller").max(255),
    quote: z.string().trim().max(5000, "Keep it under 5,000 characters"),
    rating: z.string(),
    photoUrl: z.string(),
    videoUrl: z.string().trim(),
    packageId: z.string(),
    isActive: z.boolean(),
  })
  .refine((values) => values.quote || values.videoUrl, { path: ["quote"], message: "Add a written review, a video link, or both" });

const RATINGS = [5, 4, 3, 2, 1].map((stars) => ({ value: String(stars), label: `${stars} star${stars > 1 ? "s" : ""}` }));

type FormValues = z.infer<typeof schema>;

interface TestimonialFormProps {
  defaultValues?: Testimonial;
  onSubmit: (data: TestimonialFormValues) => Promise<boolean>;
  submitLabel: string;
}

/** Every package, plus the saved choice while the list is loading or can't be seen. */
function toOptions(packages: { id: string; name: string; isActive: boolean }[], saved?: { id: string; name: string } | null) {
  const options = packages.map(({ id, name, isActive }) => ({ value: id, label: isActive ? name : `${name} (hidden)` }));
  return saved && !packages.some(({ id }) => id === saved.id) ? [{ value: saved.id, label: saved.name }, ...options] : options;
}

export function TestimonialForm({ defaultValues, onSubmit, submitLabel }: TestimonialFormProps) {
  const packages = packageHooks.useEverything();
  const form = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      name: defaultValues?.name ?? "",
      role: defaultValues?.role ?? "Traveller",
      quote: defaultValues?.quote ?? "",
      rating: defaultValues?.rating ? String(defaultValues.rating) : "",
      videoUrl: defaultValues?.videoUrl ?? "",
      photoUrl: defaultValues?.photoUrl ?? "",
      packageId: defaultValues?.packageId ?? "",
      isActive: defaultValues?.isActive ?? true,
    },
  });
  const { register, control, formState: { errors } } = form;

  // Null, not undefined, so clearing a field is saved.
  const submit = (values: FormValues) =>
    onSubmit({
      ...values,
      quote: values.quote || null,
      rating: values.rating ? Number(values.rating) : null,
      photoUrl: values.photoUrl || null,
      videoUrl: values.videoUrl || null,
      packageId: values.packageId || null,
    });

  return (
    <FormShell form={form} onSubmit={submit} submitLabel={submitLabel}>
        <FormSection title="Details" columns={2}>
          <Input id="name" label="Name" required error={errors.name?.message} {...register("name")} />
          <Input id="role" label="Country or role" required error={errors.role?.message} {...register("role")} />
          <Select id="rating" label="Stars given" placeholder="No rating" options={RATINGS} {...register("rating")} />
          {/* Controlled, so a saved choice still shows when its options arrive later. */}
          <Controller
            name="packageId"
            control={control}
            render={({ field }) => (
              <Select
                id="packageId"
                label="Package"
                placeholder="None: about the company"
                hint={packages.isError ? "The packages could not be loaded. You need permission to see them." : "The review shows on this package’s page."}
                options={toOptions(packages.data ?? [], defaultValues?.package)}
                {...field}
              />
            )}
          />
          <div className="sm:col-span-2">
            <Textarea id="quote" label="Written review" rows={6} error={errors.quote?.message} {...register("quote")} />
          </div>
          <div className="sm:col-span-2">
            <Input
              id="videoUrl"
              label="YouTube link"
              placeholder="https://www.youtube.com/watch?v=..."
              hint="Its cover picture comes from YouTube. The video must be public or unlisted."
              error={errors.videoUrl?.message}
              {...register("videoUrl")}
            />
          </div>
          <div className="sm:col-span-2">
            <Controller
              name="photoUrl"
              control={control}
              render={({ field }) => (
                <MediaUrlField
                  label="Traveller's photo"
                  hint="Optional. Upright, about 640 × 800 px, with the face in the middle: it shows large on the package page, and as a small circle elsewhere."
                  value={field.value}
                  onChange={field.onChange}
                  error={errors.photoUrl?.message}
                  folder="testimonials"
                />
              )}
            />
          </div>
          <Checkbox label="Show on the website" {...register("isActive")} />
        </FormSection>
    </FormShell>
  );
}
