import { zodResolver } from "@hookform/resolvers/zod";
import { Controller, useFieldArray, useForm } from "react-hook-form";
import { z } from "zod";
import { FormSection } from "@/components/form/FormSection";
import { FormShell } from "@/components/form/FormShell";
import { Repeater } from "@/components/form/Repeater";
import { MediaUrlField } from "@/components/media/MediaUrlField";
import { Input } from "@/components/ui/Input";
import { Textarea } from "@/components/ui/Textarea";
import { fromLines, toLines } from "@/lib/textLines";
import type { PackageDetails } from "@/types/package";
import { altitudeField, linesField, optionalNumber } from "./packageForms";

const schema = z.object({
  headline: z.string().trim().max(200),
  overview: z.string().trim().max(5000),
  highlights: linesField(30),
  maxAltitude: altitudeField.nullable(),
  grade: z.string().trim().max(50),
  startsAndEnds: z.string().trim().max(100),
  groupSize: z.string().trim().max(50),
  itineraryIntro: z.string().trim().max(3000),
  itinerary: z
    .array(
      z.object({
        title: z.string().trim().min(1, "Title is required").max(200),
        description: z.string().trim().max(3000),
        accommodation: z.string().trim().max(100),
        meals: z.string().trim().max(100),
        maxAltitude: altitudeField.nullable(),
      }),
    )
    .max(100, "Use at most 100 days"),
  included: linesField(50),
  excluded: linesField(50),
  departuresIntro: z.string().trim().max(2000),
  mapImageUrl: z.string(),
  information: z
    .array(z.object({ title: z.string().trim().min(1, "Title is required").max(60), text: z.string().trim().max(3000), points: linesField(20) }))
    .max(10, "Use at most 10 tabs"),
});

type FormValues = z.infer<typeof schema>;

interface PackageDetailsFormProps {
  defaultValues: PackageDetails | null;
  onSubmit: (details: PackageDetails) => Promise<boolean>;
}

export function PackageDetailsForm({ defaultValues: saved, onSubmit }: PackageDetailsFormProps) {
  const form = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      headline: saved?.headline ?? "",
      overview: saved?.overview ?? "",
      highlights: fromLines(saved?.highlights ?? []),
      maxAltitude: saved?.maxAltitude ?? null,
      grade: saved?.grade ?? "",
      startsAndEnds: saved?.startsAndEnds ?? "",
      groupSize: saved?.groupSize ?? "",
      itineraryIntro: saved?.itineraryIntro ?? "",
      itinerary: saved?.itinerary ?? [],
      included: fromLines(saved?.included ?? []),
      excluded: fromLines(saved?.excluded ?? []),
      departuresIntro: saved?.departuresIntro ?? "",
      mapImageUrl: saved?.mapImageUrl ?? "",
      information: saved?.information.map((topic) => ({ ...topic, points: fromLines(topic.points) })) ?? [],
    },
  });
  const { register, control, formState: { errors } } = form;
  const days = useFieldArray({ control, name: "itinerary" });
  const topics = useFieldArray({ control, name: "information" });

  const submit = (values: FormValues) =>
    onSubmit({
      ...values,
      highlights: toLines(values.highlights),
      included: toLines(values.included),
      excluded: toLines(values.excluded),
      mapImageUrl: values.mapImageUrl || null,
      information: values.information.map((topic) => ({ ...topic, points: toLines(topic.points) })),
    });

  return (
    <FormShell form={form} onSubmit={submit} submitLabel="Save Trip Details">
      <p className="text-sm text-gray-500">Everything here is optional. Parts left empty don’t show on the website.</p>

      <FormSection title="Trip facts" columns={2}>
        <Input id="maxAltitude" label="Highest point (metres)" type="number" error={errors.maxAltitude?.message} {...register("maxAltitude", optionalNumber)} />
        <Input id="grade" label="Trip grade" placeholder="e.g. Moderate" error={errors.grade?.message} {...register("grade")} />
        <Input id="startsAndEnds" label="Starts / ends" placeholder="e.g. Kathmandu" error={errors.startsAndEnds?.message} {...register("startsAndEnds")} />
        <Input id="groupSize" label="Group size" placeholder="e.g. 1–10 people" error={errors.groupSize?.message} {...register("groupSize")} />
      </FormSection>

      <FormSection title="Overview" columns={2}>
        <div className="space-y-3 sm:col-span-2">
          <Input id="headline" label="Headline" error={errors.headline?.message} {...register("headline")} />
          <Textarea id="overview" label="Overview" rows={5} error={errors.overview?.message} {...register("overview")} />
          <Textarea id="highlights" label="Trip highlights" hint="One per line." rows={5} error={errors.highlights?.message} {...register("highlights")} />
        </div>
      </FormSection>

      <FormSection title="Itinerary" columns={2}>
        <div className="space-y-4 sm:col-span-2">
          <Textarea id="itineraryIntro" label="Introduction" error={errors.itineraryIntro?.message} {...register("itineraryIntro")} />
          <Repeater
            label="Days"
            description="Day numbers follow the order of the list."
            fields={days.fields}
            onAdd={() => days.append({ title: "", description: "", accommodation: "", meals: "", maxAltitude: null })}
            onRemove={days.remove}
            onMove={days.move}
            addLabel="+ Add Day"
            emptyMessage="No days yet."
            renderRow={(_, index) => (
              <div className="grid gap-3 sm:grid-cols-3">
                <div className="space-y-3 sm:col-span-3">
                  <Input
                    id={`itinerary-${index}-title`}
                    label={`Day ${index + 1}`}
                    required
                    placeholder="e.g. Trek to Namche Bazaar (3,440m) · 5–6 hrs"
                    error={errors.itinerary?.[index]?.title?.message}
                    {...register(`itinerary.${index}.title`)}
                  />
                  <Textarea
                    id={`itinerary-${index}-description`}
                    label="Description"
                    error={errors.itinerary?.[index]?.description?.message}
                    {...register(`itinerary.${index}.description`)}
                  />
                </div>
                <Input
                  id={`itinerary-${index}-accommodation`}
                  label="Accommodation"
                  placeholder="e.g. Local Tea House"
                  error={errors.itinerary?.[index]?.accommodation?.message}
                  {...register(`itinerary.${index}.accommodation`)}
                />
                <Input
                  id={`itinerary-${index}-meals`}
                  label="Meals"
                  placeholder="e.g. B, L, D"
                  error={errors.itinerary?.[index]?.meals?.message}
                  {...register(`itinerary.${index}.meals`)}
                />
                <Input
                  id={`itinerary-${index}-maxAltitude`}
                  label="Highest point (metres)"
                  type="number"
                  error={errors.itinerary?.[index]?.maxAltitude?.message}
                  {...register(`itinerary.${index}.maxAltitude`, optionalNumber)}
                />
              </div>
            )}
          />
          {errors.itinerary?.root && <p className="text-xs text-red-600">{errors.itinerary.root.message}</p>}
        </div>
      </FormSection>

      <FormSection title="What’s included" columns={2}>
        <Textarea id="included" label="Included" hint="One per line." rows={7} error={errors.included?.message} {...register("included")} />
        <Textarea id="excluded" label="Not included" hint="One per line." rows={7} error={errors.excluded?.message} {...register("excluded")} />
      </FormSection>

      <FormSection title="Dates and map" columns={2}>
        <Textarea
          id="departuresIntro"
          label="Text above the dates"
          hint="The dates themselves are under the Dates tab."
          error={errors.departuresIntro?.message}
          {...register("departuresIntro")}
        />
        <Controller
          name="mapImageUrl"
          control={control}
          render={({ field }) => (
            <MediaUrlField label="Trip map picture" hint="At least 1730 × 1440 px." value={field.value} onChange={field.onChange} folder="packages" />
          )}
        />
      </FormSection>

      <FormSection title="Useful information" columns={2}>
        <div className="sm:col-span-2">
          <Repeater
            label="Tabs"
            description="For example Best Time, Food & Lodging, Permits, Altitude & Insurance."
            fields={topics.fields}
            onAdd={() => topics.append({ title: "", text: "", points: "" })}
            onRemove={topics.remove}
            onMove={topics.move}
            addLabel="+ Add Tab"
            emptyMessage="No tabs yet."
            renderRow={(_, index) => (
              <div className="space-y-3">
                <Input id={`information-${index}-title`} label="Title" required error={errors.information?.[index]?.title?.message} {...register(`information.${index}.title`)} />
                <Textarea id={`information-${index}-text`} label="Text" error={errors.information?.[index]?.text?.message} {...register(`information.${index}.text`)} />
                <Textarea
                  id={`information-${index}-points`}
                  label="Points"
                  hint="One per line."
                  error={errors.information?.[index]?.points?.message}
                  {...register(`information.${index}.points`)}
                />
              </div>
            )}
          />
          {errors.information?.root && <p className="mt-2 text-xs text-red-600">{errors.information.root.message}</p>}
        </div>
      </FormSection>
    </FormShell>
  );
}
