import { zodResolver } from "@hookform/resolvers/zod";
import { useState } from "react";
import { useFieldArray, useForm, useWatch } from "react-hook-form";
import { z } from "zod";
import { FormShell } from "@/components/form/FormShell";
import { Repeater } from "@/components/form/Repeater";
import { Checkbox } from "@/components/ui/Checkbox";
import { Input } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";
import { Textarea } from "@/components/ui/Textarea";
import { fromLines, toLines } from "@/lib/textLines";
import type { PackageRoute } from "@/types/package";
import { cn } from "@/utils";
import { altitudeField, linesField } from "./packageForms";
import { RouteMapPicker } from "./RouteMapPicker";
import { StopPhotos } from "./StopPhotos";

const LABEL_OPTIONS = [
  { value: "above", label: "Above" },
  { value: "below", label: "Below" },
  { value: "right", label: "To the right" },
];

const schema = z.object({
  returnsToStart: z.boolean(),
  stops: z
    .array(
      z.object({
        name: z.string().trim().min(1, "Name is required").max(100),
        altitude: altitudeField,
        day: z.number("Enter a number").int("Enter a whole number").min(1, "Must be 1 or more").max(365),
        x: z.number(),
        y: z.number(),
        label: z.enum(["above", "below", "right"]),
        stay: z.object({
          name: z.string().trim().max(150),
          walk: z.string().trim().max(100),
          description: z.string().trim().max(1000),
          amenities: linesField(10),
          highlights: linesField(10),
          photos: z.array(z.object({ url: z.string(), caption: z.string().trim().max(100) })).max(10),
        }),
      }),
    )
    .max(40, "Use at most 40 stops"),
});

export type RouteFormValues = z.infer<typeof schema>;

interface PackageRouteFormProps {
  defaultValues: PackageRoute | null;
  onSubmit: (route: PackageRoute) => Promise<boolean>;
}

export function PackageRouteForm({ defaultValues: saved, onSubmit }: PackageRouteFormProps) {
  const [selected, setSelected] = useState(0);
  const form = useForm<RouteFormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      returnsToStart: saved?.returnsToStart ?? false,
      stops:
        saved?.stops.map((stop) => ({
          ...stop,
          stay: { ...stop.stay, amenities: fromLines(stop.stay.amenities), highlights: fromLines(stop.stay.highlights) },
        })) ?? [],
    },
  });
  const { register, control, setValue, formState: { errors } } = form;
  const { fields, append, remove, move } = useFieldArray({ control, name: "stops" });
  const stops = useWatch({ control, name: "stops" });
  const returnsToStart = useWatch({ control, name: "returnsToStart" });

  const addStop = () => {
    const last = stops[stops.length - 1];
    append({
      name: "",
      altitude: Number.NaN,
      day: last ? last.day + 1 : 1,
      // To the right of the last stop, ready to be moved.
      x: last ? Math.min(last.x + 10, 90) : 10,
      y: last?.y ?? 60,
      label: "above",
      stay: { name: "", walk: "", description: "", amenities: "", highlights: "", photos: [] },
    });
    setSelected(stops.length);
  };

  const submit = (values: RouteFormValues) =>
    onSubmit({
      ...values,
      stops: values.stops.map((stop) => ({
        ...stop,
        stay: {
          ...stop.stay,
          amenities: toLines(stop.stay.amenities),
          highlights: toLines(stop.stay.highlights),
          photos: stop.stay.photos.filter(({ url }) => url),
        },
      })),
    });

  return (
    <FormShell form={form} onSubmit={submit} submitLabel="Save Route Map">
      <p className="text-sm text-gray-500">
        Choose a stop, then click the map to place it. The line follows the order of the stops, and the highest one is marked on the website.
      </p>
      <RouteMapPicker
        stops={stops}
        returnsToStart={returnsToStart}
        selected={selected}
        onSelect={setSelected}
        onPlace={(index, x, y) => {
          setValue(`stops.${index}.x`, x, { shouldDirty: true });
          setValue(`stops.${index}.y`, y, { shouldDirty: true });
        }}
      />
      <Checkbox id="returnsToStart" label="The route returns to where it started" {...register("returnsToStart")} />

      <Repeater
        label="Stops"
        fields={fields}
        onAdd={addStop}
        onRemove={(index) => {
          remove(index);
          setSelected((current) => Math.max(0, current > index ? current - 1 : Math.min(current, fields.length - 2)));
        }}
        onMove={(from, to) => {
          move(from, to);
          setSelected(to);
        }}
        addLabel="+ Add Stop"
        emptyMessage="No stops yet. Without stops, the package photo shows instead of the map."
        renderRow={(_, index) => {
          const error = errors.stops?.[index];
          return (
            <div className={cn("space-y-3 border-l-4 pl-3", index === selected ? "border-indigo-500" : "border-transparent")} onFocus={() => setSelected(index)}>
              <div className="grid gap-3 sm:grid-cols-4">
                <Input id={`stop-${index}-name`} label={`Stop ${index + 1}`} required placeholder="e.g. Namche Bazaar" error={error?.name?.message} {...register(`stops.${index}.name`)} />
                <Input
                  id={`stop-${index}-altitude`}
                  label="Altitude (metres)"
                  type="number"
                  required
                  error={error?.altitude?.message}
                  {...register(`stops.${index}.altitude`, { valueAsNumber: true })}
                />
                <Input id={`stop-${index}-day`} label="Day" type="number" required error={error?.day?.message} {...register(`stops.${index}.day`, { valueAsNumber: true })} />
                <Select id={`stop-${index}-label`} label="Name on the map" options={LABEL_OPTIONS} {...register(`stops.${index}.label`)} />
              </div>
              <details className="rounded-lg border border-gray-200 bg-white p-3" open={Boolean(error?.stay)}>
                <summary className="cursor-pointer text-sm font-medium text-gray-700">Where travellers stay</summary>
                <div className="mt-3 grid gap-3 sm:grid-cols-2">
                  <Input id={`stop-${index}-stay`} label="Place to stay" placeholder="e.g. Panorama Alpine Hostel" error={error?.stay?.name?.message} {...register(`stops.${index}.stay.name`)} />
                  <Input id={`stop-${index}-walk`} label="Walk to get there" placeholder="e.g. 5–6 hrs • +610m" error={error?.stay?.walk?.message} {...register(`stops.${index}.stay.walk`)} />
                  <div className="sm:col-span-2">
                    <Textarea id={`stop-${index}-description`} label="Description" error={error?.stay?.description?.message} {...register(`stops.${index}.stay.description`)} />
                  </div>
                  <Textarea
                    id={`stop-${index}-amenities`}
                    label="Amenities"
                    hint="One per line, e.g. Wi-Fi."
                    error={error?.stay?.amenities?.message}
                    {...register(`stops.${index}.stay.amenities`)}
                  />
                  <Textarea
                    id={`stop-${index}-highlights`}
                    label="Highlights of the day"
                    hint="One per line."
                    error={error?.stay?.highlights?.message}
                    {...register(`stops.${index}.stay.highlights`)}
                  />
                  <div className="sm:col-span-2">
                    <StopPhotos control={control} stop={index} />
                  </div>
                </div>
              </details>
            </div>
          );
        }}
      />
      {errors.stops?.root && <p className="text-xs text-red-600">{errors.stops.root.message}</p>}
    </FormShell>
  );
}
