import { zodResolver } from "@hookform/resolvers/zod";
import { Mountain } from "lucide-react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { FormShell } from "@/components/form/FormShell";
import { RichTextField } from "@/components/form/RichTextField";
import { SideColumn, SidePanel } from "@/components/form/SideColumn";
import { Input } from "@/components/ui/Input";
import { fromItems, itemsField, toItems } from "@/lib/listItems";
import { richTextField } from "@/lib/richText";
import { altitudeField, optionalNumber, type DetailsFormProps } from "./packageForms";

const factField = z.string().trim().max(100, "Use at most 100 characters");

const schema = z.object({
  headline: z.string().trim().max(200),
  overview: richTextField(5000),
  highlights: itemsField(30),
  maxAltitude: altitudeField.nullable(),
  grade: z.string().trim().max(50),
  startsAndEnds: z.string().trim().max(100),
  groupSize: z.string().trim().max(50),
  facts: z.object({ accommodation: factField, meals: factField, transport: factField, guide: factField, permits: factField, language: factField }),
});

/** Longer ones wrap on the website, so they are kept short. */
const FACTS = [
  { name: "accommodation", label: "Accommodation", placeholder: "e.g. Hotels and tea houses" },
  { name: "meals", label: "Meals", placeholder: "e.g. All meals on the trek" },
  { name: "transport", label: "Transport", placeholder: "e.g. Private vehicle" },
  { name: "guide", label: "Guide", placeholder: "e.g. Licensed trekking guide" },
  { name: "permits", label: "Permits", placeholder: "e.g. ACAP and TIMS card" },
  { name: "language", label: "Language", placeholder: "e.g. English" },
] as const;
const NO_FACTS = { accommodation: "", meals: "", transport: "", guide: "", permits: "", language: "" };

type FormValues = z.infer<typeof schema>;

export function PackageOverviewForm({ defaultValues: saved, onSubmit }: DetailsFormProps) {
  const form = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      headline: saved?.headline ?? "",
      overview: saved?.overview ?? "",
      highlights: fromItems(saved?.highlights ?? []),
      maxAltitude: saved?.maxAltitude ?? null,
      grade: saved?.grade ?? "",
      startsAndEnds: saved?.startsAndEnds ?? "",
      groupSize: saved?.groupSize ?? "",
      facts: saved?.facts ?? NO_FACTS,
    },
  });
  const { register, control, formState: { errors } } = form;

  return (
    <FormShell form={form} onSubmit={(values) => onSubmit({ ...values, highlights: toItems(values.highlights) })} submitLabel="Save Overview">
      <SideColumn
        side={
          <SidePanel title="Trip facts" icon={Mountain} description="The quick facts under the title. Empty ones don’t show on the website.">
            <Input id="maxAltitude" label="Highest point (metres)" type="number" error={errors.maxAltitude?.message} {...register("maxAltitude", optionalNumber)} />
            <Input id="grade" label="Trip grade" placeholder="e.g. Moderate" error={errors.grade?.message} {...register("grade")} />
            <Input id="startsAndEnds" label="Starts / ends" placeholder="e.g. Kathmandu" error={errors.startsAndEnds?.message} {...register("startsAndEnds")} />
            <Input id="groupSize" label="Group size" placeholder="e.g. 1–10 people" error={errors.groupSize?.message} {...register("groupSize")} />
            {FACTS.map(({ name, label, placeholder }) => (
              <Input key={name} id={`facts-${name}`} label={label} placeholder={placeholder} error={errors.facts?.[name]?.message} {...register(`facts.${name}`)} />
            ))}
          </SidePanel>
        }
      >
        <Input id="headline" label="Headline" hint="The large title above the overview." error={errors.headline?.message} {...register("headline")} />
        <RichTextField control={control} name="overview" label="Overview" minHeight={200} />
        <RichTextField control={control} name="highlights" label="Trip highlights" hint="Press Enter for the next point." minHeight={140} isList />
      </SideColumn>
    </FormShell>
  );
}
