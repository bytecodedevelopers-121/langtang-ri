import { zodResolver } from "@hookform/resolvers/zod";
import { useQuery } from "@tanstack/react-query";
import { Controller, useForm, useWatch } from "react-hook-form";
import { z } from "zod";
import { FormShell } from "@/components/form/FormShell";
import { RichTextField } from "@/components/form/RichTextField";
import { MultiSelectTags } from "@/components/ui/MultiSelectTags";
import { Textarea } from "@/components/ui/Textarea";
import { queryKeys } from "@/lib/queryKeys";
import { richTextField } from "@/lib/richText";
import { packageService } from "@/services/package.service";
import type { DetailsFormProps } from "./packageForms";

/** Matches the limits in backend/src/modules/package/dto/package-details.dto.ts. */
const MAX_DESCRIPTION = 200;
const schema = z.object({
  intro: richTextField(2000),
  packageIds: z.array(z.string()).max(6, "Choose at most 6 trips"),
  descriptions: z.record(z.string(), z.string().trim().max(MAX_DESCRIPTION, `Keep this under ${MAX_DESCRIPTION} characters`)),
});

type FormValues = z.infer<typeof schema>;

interface PackageAddOnsFormProps extends DetailsFormProps {
  /** Itself, which can't be chosen. */
  packageId: string;
}

export function PackageAddOnsForm({ packageId, defaultValues: saved, onSubmit }: PackageAddOnsFormProps) {
  const { intro = "", packageIds = [], descriptions = {} } = saved?.addOns ?? {};
  const form = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: { intro, packageIds, descriptions: Object.fromEntries(packageIds.map((id) => [id, descriptions[id] ?? ""])) },
  });
  const { control, register, formState: { errors } } = form;
  const chosen = useWatch({ control, name: "packageIds" });
  const packages = useQuery({ queryKey: [...queryKeys.packages.all, "everything"], queryFn: () => packageService.getEverything() });
  const options = (packages.data ?? []).filter(({ id }) => id !== packageId).map(({ id, name, isActive }) => ({ value: id, label: isActive ? name : `${name} (draft)` }));
  const chosenTrips = chosen.flatMap((id) => options.find(({ value }) => value === id) ?? []);

  /** Those of trips that were removed again stay in the form, in case they come back, but aren’t saved. */
  const submit = (values: FormValues) =>
    onSubmit({ addOns: { ...values, descriptions: Object.fromEntries(values.packageIds.flatMap((id) => (values.descriptions[id] ? [[id, values.descriptions[id]]] : []))) } });

  return (
    <FormShell form={form} onSubmit={submit} submitLabel="Save Add-On Trips">
      <RichTextField control={control} name="intro" label="Introduction" hint="Optional. Only shown together with at least one trip." minHeight={64} />
      <div>
        <p className="mb-1.5 text-sm font-medium text-gray-700">Trips</p>
        <Controller
          control={control}
          name="packageIds"
          render={({ field, fieldState }) => (
            // Until the list is here, chosen trips have no names to show.
            packages.data ? <MultiSelectTags options={options} value={field.value.filter((id) => options.some(({ value }) => value === id))} onChange={field.onChange} error={fieldState.error?.message} placeholder="Add a trip…" /> : <p className="text-xs text-gray-500">{packages.isError ? "The packages couldn’t be loaded. Refresh to try again." : "Loading packages…"}</p>
          )}
        />
        <p className="mt-1.5 text-xs text-gray-500">Trips that travellers can combine with this one. Drafts show on the website once they are published. Each one’s photo, name, length and link come from its own package.</p>
      </div>
      {chosenTrips.length > 0 && (
        <section aria-label="Short descriptions" className="space-y-4 border-t border-gray-100 pt-6">
          <div>
            <h4 className="text-sm font-semibold text-gray-900">Short descriptions</h4>
            <p className="mt-0.5 text-xs text-gray-500">Optional. Left empty, the website shows the trip’s own headline or, without one, its description for search engines.</p>
          </div>
          {chosenTrips.map(({ value, label }) => (
            <Textarea key={value} id={`description-${value}`} label={label} rows={2} maxLength={MAX_DESCRIPTION} error={errors.descriptions?.[value]?.message} {...register(`descriptions.${value}`)} />
          ))}
        </section>
      )}
    </FormShell>
  );
}
