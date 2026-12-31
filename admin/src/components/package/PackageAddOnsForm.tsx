import { zodResolver } from "@hookform/resolvers/zod";
import { useQuery } from "@tanstack/react-query";
import { Controller, useForm } from "react-hook-form";
import { z } from "zod";
import { FormShell } from "@/components/form/FormShell";
import { RichTextField } from "@/components/form/RichTextField";
import { MultiSelectTags } from "@/components/ui/MultiSelectTags";
import { queryKeys } from "@/lib/queryKeys";
import { richTextField } from "@/lib/richText";
import { packageService } from "@/services/package.service";
import type { DetailsFormProps } from "./packageForms";

/** Matches the limits in backend/src/modules/package/dto/package-details.dto.ts. */
const schema = z.object({ intro: richTextField(2000), packageIds: z.array(z.string()).max(6, "Choose at most 6 trips") });

type FormValues = z.infer<typeof schema>;

interface PackageAddOnsFormProps extends DetailsFormProps {
  /** Itself, which can't be chosen. */
  packageId: string;
}

export function PackageAddOnsForm({ packageId, defaultValues: saved, onSubmit }: PackageAddOnsFormProps) {
  const form = useForm<FormValues>({ resolver: zodResolver(schema), defaultValues: { intro: saved?.addOns?.intro ?? "", packageIds: saved?.addOns?.packageIds ?? [] } });
  const { control } = form;
  const packages = useQuery({ queryKey: [...queryKeys.packages.all, "everything"], queryFn: () => packageService.getEverything() });
  const options = (packages.data ?? []).filter(({ id }) => id !== packageId).map(({ id, name, isActive }) => ({ value: id, label: isActive ? name : `${name} (draft)` }));

  return (
    <FormShell form={form} onSubmit={(addOns) => onSubmit({ addOns })} submitLabel="Save Add-On Trips">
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
        <p className="mt-1.5 text-xs text-gray-500">Trips that travellers can combine with this one. Drafts show on the website once they are published.</p>
      </div>
    </FormShell>
  );
}
