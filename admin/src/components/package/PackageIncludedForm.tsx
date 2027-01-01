import { zodResolver } from "@hookform/resolvers/zod";
import { Check, X } from "lucide-react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { FormShell } from "@/components/form/FormShell";
import { RichTextField } from "@/components/form/RichTextField";
import { fromItems, itemsField, toItems } from "@/lib/listItems";
import type { DetailsFormProps } from "./packageForms";

const schema = z.object({ included: itemsField(50), excluded: itemsField(50) });

type FormValues = z.infer<typeof schema>;

export function PackageIncludedForm({ defaultValues: saved, onSubmit }: DetailsFormProps) {
  const form = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: { included: fromItems(saved?.included ?? []), excluded: fromItems(saved?.excluded ?? []) },
  });

  return (
    <FormShell form={form} onSubmit={({ included, excluded }) => onSubmit({ included: toItems(included), excluded: toItems(excluded) })} submitLabel="Save What’s Included">
      <p className="text-sm text-gray-500">Press Enter for the next point, or paste a whole list: each line becomes a point.</p>
      <div className="grid items-start gap-5 lg:grid-cols-2">
        <RichTextField control={form.control} name="included" label={<span className="flex items-center gap-1.5"><Check aria-hidden="true" className="h-4 w-4 text-green-600" />Included</span>} minHeight={280} isList />
        <RichTextField control={form.control} name="excluded" label={<span className="flex items-center gap-1.5"><X aria-hidden="true" className="h-4 w-4 text-red-600" />Not included</span>} minHeight={280} isList />
      </div>
    </FormShell>
  );
}
