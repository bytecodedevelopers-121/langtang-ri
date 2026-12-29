import { zodResolver } from "@hookform/resolvers/zod";
import { useFieldArray, useForm } from "react-hook-form";
import { z } from "zod";
import { FormShell } from "@/components/form/FormShell";
import { Repeater } from "@/components/form/Repeater";
import { RichTextField } from "@/components/form/RichTextField";
import { Input } from "@/components/ui/Input";
import { richTextField } from "@/lib/richText";
import type { PackageRoute } from "@/types/package";
import { ItineraryDayRoute, ItineraryDayTitle } from "./ItineraryDay";
import { altitudeField, optionalNumber, type DetailsFormProps } from "./packageForms";

const schema = z.object({
  itineraryIntro: richTextField(3000),
  itinerary: z
    .array(
      z.object({
        title: z.string().trim().min(1, "Title is required").max(200),
        description: richTextField(3000),
        accommodation: z.string().trim().max(100),
        meals: z.string().trim().max(100),
        maxAltitude: altitudeField.nullable(),
      }),
    )
    .max(100, "Use at most 100 days"),
});

type FormValues = z.infer<typeof schema>;

interface PackageItineraryFormProps extends DetailsFormProps {
  /** As saved. */
  route: PackageRoute | null;
  /** The number of days under Basics. */
  durationDays: number;
  onOpenRoute: () => void;
}

export function PackageItineraryForm({ defaultValues: saved, route, durationDays, onOpenRoute, onSubmit }: PackageItineraryFormProps) {
  const form = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: { itineraryIntro: saved?.itineraryIntro ?? "", itinerary: saved?.itinerary ?? [] },
  });
  const { register, control, getValues, formState: { errors } } = form;
  const { fields, append, insert, remove, move } = useFieldArray({ control, name: "itinerary" });

  return (
    <FormShell form={form} onSubmit={onSubmit} submitLabel="Save Itinerary">
      <RichTextField control={control} name="itineraryIntro" label="Introduction" hint="Optional. Shown above the days." minHeight={64} />
      <Repeater
        label="Days"
        description={`Click a day to edit it, or drag it to another place. ${fields.length === durationDays ? `All ${durationDays} days of the trip are here.` : `The trip has ${durationDays} days under Basics, and ${fields.length} ${fields.length === 1 ? "is" : "are"} here.`}`}
        fields={fields}
        onAdd={() => append({ title: "", description: "", accommodation: "", meals: "", maxAltitude: null })}
        onRemove={remove}
        onMove={move}
        onDuplicate={(index) => insert(index + 1, getValues(`itinerary.${index}`), { shouldFocus: false })}
        removeWarning={(index) => `Day ${index + 1} goes, with everything written in it. The days after it move up.`}
        addLabel="+ Add Day"
        emptyMessage="No days yet."
        renderTitle={(index) => <ItineraryDayTitle control={control} index={index} isLast={index === fields.length - 1} />}
        renderRow={(_, index) => {
          const error = errors.itinerary?.[index];
          return (
            <div className="grid gap-3 sm:grid-cols-3">
              <div className="space-y-4 sm:col-span-3">
                <ItineraryDayRoute route={route} day={index + 1} onOpenRoute={onOpenRoute} />
                <Input id={`itinerary-${index}-title`} label="Title" required placeholder="e.g. Trek to Namche Bazaar (3,440m) · 5–6 hrs" error={error?.title?.message} {...register(`itinerary.${index}.title`)} />
                <RichTextField control={control} name={`itinerary.${index}.description`} label="Description" />
              </div>
              <Input id={`itinerary-${index}-accommodation`} label="Accommodation" placeholder="e.g. Local Tea House" error={error?.accommodation?.message} {...register(`itinerary.${index}.accommodation`)} />
              <Input id={`itinerary-${index}-meals`} label="Meals" placeholder="e.g. B, L, D" error={error?.meals?.message} {...register(`itinerary.${index}.meals`)} />
              <Input id={`itinerary-${index}-maxAltitude`} label="Highest point (metres)" type="number" error={error?.maxAltitude?.message} {...register(`itinerary.${index}.maxAltitude`, optionalNumber)} />
            </div>
          );
        }}
      />
      {errors.itinerary?.root && <p data-form-error className="text-xs text-red-600">{errors.itinerary.root.message}</p>}
    </FormShell>
  );
}
