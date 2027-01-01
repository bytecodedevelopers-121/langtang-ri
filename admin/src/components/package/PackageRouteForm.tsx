import { zodResolver } from "@hookform/resolvers/zod";
import { MousePointerClick } from "lucide-react";
import { useState } from "react";
import { useFieldArray, useForm, useWatch } from "react-hook-form";
import { z } from "zod";
import { RichTextField } from "@/components/form/RichTextField";
import { FormShell } from "@/components/form/FormShell";
import { Repeater } from "@/components/form/Repeater";
import { Checkbox } from "@/components/ui/Checkbox";
import { Input } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";
import { Textarea } from "@/components/ui/Textarea";
import { fromItems, itemsField, toItems } from "@/lib/listItems";
import { fromLines, toLines } from "@/lib/textLines";
import type { PackageRoute } from "@/types/package";
import { richTextField } from "@/lib/richText";
import { cn } from "@/utils";
import { ElevationProfile } from "./ElevationProfile";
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
          description: richTextField(1000),
          amenities: linesField(10),
          highlights: itemsField(10),
          photos: z.array(z.object({ url: z.string(), caption: z.string().trim().max(100) })).max(10, "Use at most 10 photos"),
        }),
      }),
    )
    .max(40, "Use at most 40 stops"),
});

export type RouteFormValues = z.infer<typeof schema>;

interface StopTitleProps {
  stop: RouteFormValues["stops"][number] | undefined;
  index: number;
  isSelected: boolean;
}

function StopTitle({ stop, index, isSelected }: StopTitleProps) {
  return (
    <span className="flex items-center gap-3">
      <span className={cn("grid h-6 w-6 shrink-0 place-items-center rounded-full text-[11px] font-bold text-white", isSelected ? "bg-indigo-600 ring-4 ring-indigo-500/20" : index === 0 ? "bg-green-600" : "bg-gray-800")}>{index + 1}</span>
      <span className="min-w-0">
        <span className="block font-medium break-words text-gray-900">{stop?.name.trim() || <span className="font-normal text-gray-400">No name yet</span>}</span>
        <span className="block text-xs text-gray-500">
          Day {stop?.day || "–"}{Number.isFinite(stop?.altitude) && ` · ${stop!.altitude.toLocaleString("en-US")}m`}
        </span>
      </span>
    </span>
  );
}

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
          stay: { ...stop.stay, amenities: fromLines(stop.stay.amenities), highlights: fromItems(stop.stay.highlights) },
        })) ?? [],
    },
  });
  const { register, control, setValue, formState: { errors } } = form;
  const { fields, append, remove, move } = useFieldArray({ control, name: "stops" });
  const stops = useWatch({ control, name: "stops" });
  const returnsToStart = useWatch({ control, name: "returnsToStart" });
  const [openRows, setOpenRows] = useState<number[]>([]);
  const current = stops[selected];
  /** Shows the stop in the list, with the others folded away. */
  const openStop = (index: number) => {
    setSelected(index);
    setOpenRows([index]);
  };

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
          highlights: toItems(stop.stay.highlights),
          photos: stop.stay.photos.filter(({ url }) => url),
        },
      })),
    });

  return (
    <FormShell form={form} onSubmit={submit} submitLabel="Save Route Map">
      <div className="grid items-start gap-6 xl:grid-cols-[340px_minmax(0,1fr)] min-[1400px]:grid-cols-[400px_minmax(0,1fr)]">
        <div className="min-w-0 space-y-3 xl:sticky xl:top-4 xl:order-last">
          <RouteMapPicker
            stops={stops}
            returnsToStart={returnsToStart}
            selected={selected}
            onSelect={openStop}
            onPlace={(index, x, y) => {
              setValue(`stops.${index}.x`, x, { shouldDirty: true });
              setValue(`stops.${index}.y`, y, { shouldDirty: true });
            }}
          />
          <p className="flex items-start gap-1.5 text-xs text-gray-500">
            <MousePointerClick aria-hidden="true" className="mt-px h-3.5 w-3.5 shrink-0" />
            <span>{current ? <>Click the map to place <strong className="font-medium text-gray-700">{current.name || `Stop ${selected + 1}`}</strong>, or drag any stop. The arrow keys move it a little.</> : "The line follows the order of the stops."}</span>
          </p>
          <ElevationProfile stops={stops} selected={selected} onSelect={openStop} />
          <Checkbox id="returnsToStart" label="The route returns to where it started" {...register("returnsToStart")} />
        </div>
        <div className="min-w-0 space-y-3">
      <Repeater
        label="Stops"
        description="In the order they are reached. The highest one is marked on the website."
        openRows={openRows}
        onOpenRowsChange={setOpenRows}
        onTitleClick={setSelected}
        renderTitle={(index) => <StopTitle stop={stops[index]} index={index} isSelected={index === selected} />}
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
        removeWarning={(index) => `“${stops[index]?.name || `Stop ${index + 1}`}” goes, with everything written about the stay there.`}
        addLabel="+ Add Stop"
        emptyMessage="No stops yet. Without stops, the package photo shows instead of the map."
        renderRow={(_, index) => {
          const error = errors.stops?.[index];
          return (
            <div className="space-y-3" onFocus={() => setSelected(index)}>
              <div className="grid gap-3 sm:grid-cols-2">
                <Input id={`stop-${index}-name`} label="Name" required placeholder="e.g. Namche Bazaar" error={error?.name?.message} {...register(`stops.${index}.name`)} />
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
                <div className="mt-3 grid gap-3 sm:grid-cols-2 xl:grid-cols-1">
                  <Input id={`stop-${index}-stay`} label="Place to stay" placeholder="e.g. Panorama Alpine Hostel" error={error?.stay?.name?.message} {...register(`stops.${index}.stay.name`)} />
                  <Input id={`stop-${index}-walk`} label="Walk to get there" placeholder="e.g. 5–6 hrs • +610m" error={error?.stay?.walk?.message} {...register(`stops.${index}.stay.walk`)} />
                  <div className="sm:col-span-2 xl:col-span-1">
                    <RichTextField control={control} name={`stops.${index}.stay.description`} label="Description" />
                  </div>
                  <Textarea
                    id={`stop-${index}-amenities`}
                    label="Amenities"
                    hint="One per line, e.g. Wi-Fi."
                    error={error?.stay?.amenities?.message}
                    {...register(`stops.${index}.stay.amenities`)}
                  />
                  <RichTextField control={control} name={`stops.${index}.stay.highlights`} label="Highlights of the day" hint="Press Enter for the next point." minHeight={64} isList />
                  <div className="sm:col-span-2 xl:col-span-1">
                    <StopPhotos control={control} stop={index} />
                    {error?.stay?.photos?.root && <p data-form-error className="mt-1.5 text-xs text-red-600">{error.stay.photos.root.message}</p>}
                  </div>
                </div>
              </details>
            </div>
          );
        }}
      />
      {errors.stops?.root && <p data-form-error className="text-xs text-red-600">{errors.stops.root.message}</p>}
        </div>
      </div>
    </FormShell>
  );
}
