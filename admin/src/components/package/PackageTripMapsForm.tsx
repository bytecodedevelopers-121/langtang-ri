import { zodResolver } from "@hookform/resolvers/zod";
import { Controller, useFieldArray, useForm } from "react-hook-form";
import { z } from "zod";
import { FormShell } from "@/components/form/FormShell";
import { Repeater } from "@/components/form/Repeater";
import { RichTextField } from "@/components/form/RichTextField";
import { MediaUrlField } from "@/components/media/MediaUrlField";
import { Input } from "@/components/ui/Input";
import { richTextField } from "@/lib/richText";
import type { TripMap } from "@/types/package";

/** Matches the limits in backend/src/modules/package/dto/package-details.dto.ts. */
const schema = z.object({
  tripMaps: z
    .array(z.object({ title: z.string().trim().min(1, "Title is required").max(150), imageUrl: z.string().min(1, "Choose a picture"), description: richTextField(500) }))
    .max(10, "Use at most 10 maps"),
});

type FormValues = z.infer<typeof schema>;

interface PackageTripMapsFormProps {
  defaultValues: TripMap[];
  onSubmit: (tripMaps: TripMap[]) => Promise<boolean>;
}

export function PackageTripMapsForm({ defaultValues, onSubmit }: PackageTripMapsFormProps) {
  const form = useForm<FormValues>({ resolver: zodResolver(schema), defaultValues: { tripMaps: defaultValues } });
  const { register, control, formState: { errors } } = form;
  const { fields, append, remove, move } = useFieldArray({ control, name: "tripMaps" });

  return (
    <FormShell form={form} onSubmit={({ tripMaps }) => onSubmit(tripMaps)} submitLabel="Save Trip Maps">
      <Repeater
        label="Trip maps"
        description="Map pictures, shown on the package page and opened full screen. The drawn map with the stops is under Route map."
        fields={fields}
        onAdd={() => append({ title: "", imageUrl: "", description: "" })}
        onRemove={remove}
        onMove={move}
        addLabel="+ Add Map"
        emptyMessage="No maps yet."
        renderRow={(_, index) => {
          const error = errors.tripMaps?.[index];
          return (
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="space-y-3">
                <Input id={`map-${index}-title`} label="Title" required placeholder="e.g. Langtang Valley route" error={error?.title?.message} {...register(`tripMaps.${index}.title`)} />
                <RichTextField control={control} name={`tripMaps.${index}.description`} label="Description" hint="Optional. Shown under the map when it’s open." minHeight={64} />
              </div>
              <Controller
                name={`tripMaps.${index}.imageUrl`}
                control={control}
                render={({ field }) => (
                  <MediaUrlField label="Picture" hint="At least 1730 px wide, so that the names can be read." value={field.value} onChange={field.onChange} error={error?.imageUrl?.message} folder="packages" isLarge />
                )}
              />
            </div>
          );
        }}
      />
      {errors.tripMaps?.root && <p data-form-error className="text-xs text-red-600">{errors.tripMaps.root.message}</p>}
    </FormShell>
  );
}
