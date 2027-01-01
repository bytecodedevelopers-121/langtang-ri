import { zodResolver } from "@hookform/resolvers/zod";
import { CloudSun, Eye } from "lucide-react";
import { useForm, useWatch } from "react-hook-form";
import { z } from "zod";
import { FormSection } from "@/components/form/FormSection";
import { FormShell } from "@/components/form/FormShell";
import { SideColumn, SidePanel } from "@/components/form/SideColumn";
import { Button } from "@/components/ui/Button";
import { Checkbox } from "@/components/ui/Checkbox";
import { Input } from "@/components/ui/Input";
import { formatCoordinates, parseCoordinates } from "@/lib/nepalMap/coordinates";
import type { PackageWeather } from "@/types/package";
import { altitudeField, optionalNumber } from "./packageForms";

interface Values {
  place: string;
  coordinates: string;
  elevation: number | null;
  showOnHome: boolean;
}

const EMPTY: Values = { place: "", coordinates: "", elevation: null, showOnHome: false };
const isEmpty = ({ place, coordinates, elevation, showOnHome }: Values) => !place && !coordinates && elevation === null && !showOnHome;

/** All of it, or nothing. The limits match PackageWeatherDto in backend/src/modules/package/dto/create-package.dto.ts. */
const schema = z
  .object({
    place: z.string().trim().max(40, "Keep this under 40 characters"),
    coordinates: z.string().trim(),
    elevation: altitudeField.nullable(),
    showOnHome: z.boolean(),
  })
  .superRefine((values, context) => {
    if (isEmpty(values)) return;
    const fail = (field: keyof Values, message: string) => context.addIssue({ code: "custom", path: [field], message });
    const position = parseCoordinates(values.coordinates);
    if (!values.place) fail("place", "Name the place");
    if (!position) fail("coordinates", "Enter two numbers, e.g. 28.2116, 85.5665");
    else if (Math.abs(position.latitude) > 60 || Math.abs(position.longitude) > 180) fail("coordinates", "Latitude comes first, e.g. 28.2116, 85.5665");
    if (values.elevation === null) fail("elevation", "Enter the altitude");
  });

interface PackageWeatherFormProps {
  defaultValues: PackageWeather | null;
  /** Null when everything was cleared. */
  onSubmit: (weather: PackageWeather | null) => Promise<boolean>;
}

/** The place on the trip whose live weather the website shows. */
export function PackageWeatherForm({ defaultValues, onSubmit }: PackageWeatherFormProps) {
  const form = useForm<Values>({
    resolver: zodResolver(schema),
    defaultValues: defaultValues
      ? { place: defaultValues.place, coordinates: formatCoordinates(defaultValues), elevation: defaultValues.elevation, showOnHome: defaultValues.showOnHome }
      : EMPTY,
  });
  const { register, control, setValue, formState: { errors } } = form;
  const values = useWatch({ control }) as Values;

  const submit = ({ place, coordinates, elevation, showOnHome }: Values) => {
    const position = parseCoordinates(coordinates);
    return onSubmit(position && elevation !== null ? { place, ...position, elevation, showOnHome } : null);
  };
  const clear = () => {
    for (const name of Object.keys(EMPTY) as (keyof Values)[]) setValue(name, EMPTY[name], { shouldDirty: true });
    form.clearErrors();
  };

  return (
    <FormShell form={form} onSubmit={submit} submitLabel="Save Weather">
      <SideColumn
        side={
          <SidePanel title="Home page" icon={Eye} description="Ticked places come first under Weather Updates, once the package is published. Other places fill the rest.">
            <Checkbox id="weather-showOnHome" label="Show on the home page" {...register("showOnHome")} />
          </SidePanel>
        }
      >
        <FormSection title="Weather" icon={CloudSun} description="A place on this trip, such as its highest stop. Its weather is live and updates by itself.">
          <div className="sm:col-span-2">
            <Input id="weather-place" label="Place" placeholder="e.g. Kyanjin Gompa" error={errors.place?.message} {...register("place")} />
          </div>
          <Input
            id="weather-coordinates"
            label="Coordinates"
            placeholder="28.2116, 85.5665"
            hint="Right-click the place in Google Maps to copy these."
            error={errors.coordinates?.message}
            {...register("coordinates")}
          />
          <Input
            id="weather-elevation"
            label="Altitude (m)"
            type="number"
            min="0"
            placeholder="3870"
            hint="Needed for the right temperature."
            error={errors.elevation?.message}
            {...register("elevation", optionalNumber)}
          />
          {!isEmpty(values) && (
            <div className="sm:col-span-2">
              <Button type="button" variant="secondary" size="sm" onClick={clear}>Remove the weather</Button>
            </div>
          )}
        </FormSection>
      </SideColumn>
    </FormShell>
  );
}
