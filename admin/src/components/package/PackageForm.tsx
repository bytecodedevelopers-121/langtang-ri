import { useForm, Controller, FormProvider } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Input } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";
import { Alert } from "@/components/ui/Alert";
import { Checkbox } from "@/components/ui/Checkbox";
import { FormSection } from "@/components/form/FormSection";
import { FormShell } from "@/components/form/FormShell";
import { MediaUrlField } from "@/components/media/MediaUrlField";
import { destinationHooks } from "@/hooks/queries/useDestinations";
import { activityHooks } from "@/hooks/queries/useActivities";
import { SEASON_LABELS, type Package, type PackageFormValues, type TravelSeason } from "@/types/package";
import { MapLocationFields } from "./MapLocationFields";
import { fromMapLocationValues, mapLocationField, toMapLocationValues } from "./packageForms";

const SEASONS = Object.keys(SEASON_LABELS) as [TravelSeason, ...TravelSeason[]];

const schema = z.object({
  name: z.string().trim().min(1, "Name is required").max(150),
  imageUrl: z.string(),
  price: z.number("Enter a price").positive("Must be more than 0").max(1_000_000).multipleOf(0.01, "Use at most 2 decimals"),
  durationDays: z.number("Enter the number of days").int("Enter a whole number").min(1, "Must be 1 or more").max(365, "Must be 365 or less"),
  destinationId: z.string().min(1, "Choose a destination"),
  activityId: z.string().min(1, "Choose an activity"),
  seasons: z.array(z.enum(SEASONS)).min(1, "Choose at least one"),
  mapLocation: mapLocationField,
  isFeatured: z.boolean(),
  isActive: z.boolean(),
});

type FormValues = z.infer<typeof schema>;

interface PackageFormProps {
  defaultValues?: Package;
  onSubmit: (data: PackageFormValues) => Promise<boolean>;
  submitLabel: string;
}

/** Everything that can be chosen, plus the saved choice in case the list doesn't include it. */
function toOptions(items: { id: string; name: string; isActive: boolean }[], saved?: { id: string; name: string }) {
  const options = items.map(({ id, name, isActive }) => ({ value: id, label: isActive ? name : `${name} (hidden)` }));
  return saved && !items.some(({ id }) => id === saved.id) ? [{ value: saved.id, label: saved.name }, ...options] : options;
}

export function PackageForm({ defaultValues, onSubmit, submitLabel }: PackageFormProps) {
  const destinations = destinationHooks.useList({ perPage: 100 });
  const activities = activityHooks.useList({ perPage: 100 });

  const form = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      name: defaultValues?.name ?? "",
      imageUrl: defaultValues?.imageUrl ?? "",
      price: defaultValues?.price,
      durationDays: defaultValues?.durationDays,
      destinationId: defaultValues?.destinationId ?? "",
      activityId: defaultValues?.activityId ?? "",
      seasons: defaultValues?.seasons ?? [],
      mapLocation: toMapLocationValues(defaultValues?.mapLocation),
      isFeatured: defaultValues?.isFeatured ?? false,
      isActive: defaultValues?.isActive ?? true,
    },
  });
  const { register, control, formState: { errors } } = form;

  // Null, not undefined, so clearing the photo or the pin is saved.
  const submit = (values: FormValues) =>
    onSubmit({ ...values, imageUrl: values.imageUrl || null, mapLocation: fromMapLocationValues(values.mapLocation) });

  return (
    <FormShell form={form} onSubmit={submit} submitLabel={submitLabel}>
      {(destinations.isError || activities.isError) && (
        <Alert variant="error" message="Could not load the destinations and activities. You need permission to see both to add a package." />
      )}

      <FormSection title="Details" columns={2}>
          <Input id="name" label="Name" required error={errors.name?.message} {...register("name")} />
          <Input
            id="price"
            label="Price per person (US$)"
            type="number"
            step="0.01"
            min="0"
            required
            error={errors.price?.message}
            {...register("price", { valueAsNumber: true })}
          />
          {/* Controlled, so a saved choice still shows when its options arrive later. */}
          <Controller
            name="destinationId"
            control={control}
            render={({ field }) => (
              <Select
                id="destinationId"
                label="Destination"
                required
                placeholder="Choose a destination"
                options={toOptions(destinations.data?.data.items ?? [], defaultValues && { id: defaultValues.destinationId, name: defaultValues.destination.name })}
                error={errors.destinationId?.message}
                {...field}
              />
            )}
          />
          <Controller
            name="activityId"
            control={control}
            render={({ field }) => (
              <Select
                id="activityId"
                label="Activity"
                required
                placeholder="Choose an activity"
                options={toOptions(activities.data?.data.items ?? [], defaultValues && { id: defaultValues.activityId, name: defaultValues.activity.name })}
                error={errors.activityId?.message}
                {...field}
              />
            )}
          />
          <Input
            id="durationDays"
            label="Days"
            type="number"
            min="1"
            required
            error={errors.durationDays?.message}
            {...register("durationDays", { valueAsNumber: true })}
          />
          <fieldset className="sm:col-span-2">
            <legend className="mb-1.5 text-sm font-medium text-gray-700">
              Best months<span className="ml-0.5 text-red-500">*</span>
            </legend>
            <div className="flex flex-wrap gap-x-6 gap-y-2">
              {SEASONS.map((season) => (
                <Checkbox key={season} label={SEASON_LABELS[season]} value={season} {...register("seasons")} />
              ))}
            </div>
            {errors.seasons && <p className="mt-1.5 text-xs text-red-600">{errors.seasons.message}</p>}
          </fieldset>
          <div className="sm:col-span-2">
            <Controller
              name="imageUrl"
              control={control}
              render={({ field }) => (
                <MediaUrlField
                  label="Photo"
                  hint="Landscape, at least 850 × 570 px."
                  value={field.value}
                  onChange={field.onChange}
                  error={errors.imageUrl?.message}
                  folder="packages"
                />
              )}
            />
          </div>
          <Checkbox label="Feature on the home page and in the footer" {...register("isFeatured")} />
          <Checkbox label="Show on the website" {...register("isActive")} />
        </FormSection>

      <FormProvider {...form}>
        <MapLocationFields />
      </FormProvider>
    </FormShell>
  );
}
