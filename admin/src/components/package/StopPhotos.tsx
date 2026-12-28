import { Controller, useFieldArray, type Control } from "react-hook-form";
import { Repeater } from "@/components/form/Repeater";
import { MediaUrlField } from "@/components/media/MediaUrlField";
import { Input } from "@/components/ui/Input";
import type { RouteFormValues } from "./PackageRouteForm";

export function StopPhotos({ control, stop }: { control: Control<RouteFormValues>; stop: number }) {
  const photos = useFieldArray({ control, name: `stops.${stop}.stay.photos` });
  return (
    <Repeater
      label="Photos"
      description="Landscape, at least 800 × 330 px. Rows without a picture aren’t saved."
      fields={photos.fields}
      onAdd={() => photos.append({ url: "", caption: "" })}
      onRemove={photos.remove}
      addLabel="+ Add Photo"
      emptyMessage="No photos yet."
      renderRow={(_, index) => (
        <div className="grid gap-3 sm:grid-cols-2">
          <Controller
            name={`stops.${stop}.stay.photos.${index}.url`}
            control={control}
            render={({ field }) => <MediaUrlField label="Picture" value={field.value} onChange={field.onChange} folder="packages" />}
          />
          <Controller
            name={`stops.${stop}.stay.photos.${index}.caption`}
            control={control}
            render={({ field, fieldState }) => (
              <Input id={`stop-${stop}-photo-${index}-caption`} label="Caption" placeholder="e.g. Lodge Exterior" error={fieldState.error?.message} {...field} />
            )}
          />
        </div>
      )}
    />
  );
}
