import { useState } from "react";
import { useFormContext, useWatch } from "react-hook-form";
import { MapPin } from "lucide-react";
import { FormSection } from "@/components/form/FormSection";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";
import { formatCoordinates, isInNepal, parseCoordinates, type Coordinates } from "@/lib/nepalMap/coordinates";
import { projectToMap } from "@/lib/nepalMap/map-projection";
import { mapRegions } from "@/lib/nepalMap/map-regions";
import { regionAt } from "@/lib/nepalMap/regionAt";
import { NepalMapPicker } from "./NepalMapPicker";
import type { MapLocationValues } from "./packageForms";

const REGION_OPTIONS = mapRegions.map(({ slug, name }) => ({ value: slug, label: name })).sort((a, b) => a.label.localeCompare(b.label));

const readPin = (text: string) => {
  const position = parseCoordinates(text);
  return position && isInNepal(position) ? position : null;
};
const drawnRegion = (pin: Coordinates | null) => (pin && regionAt(projectToMap(pin.latitude, pin.longitude))?.slug) ?? "";

/** Where the package's pin goes on the home page. The region follows the pin, unless another one was chosen by hand. */
export function MapLocationFields() {
  const { control, register, setValue, getValues, formState } = useFormContext<{ mapLocation: MapLocationValues }>();
  const { region, coordinates } = useWatch({ control, name: "mapLocation" });
  const errors = formState.errors.mapLocation;
  const pin = readPin(coordinates);

  const [chosenByHand, setChosenByHand] = useState(region !== "" && region !== drawnRegion(pin));

  const update = (next: Partial<MapLocationValues>) =>
    setValue("mapLocation", { ...getValues("mapLocation"), ...next }, { shouldDirty: true, shouldValidate: formState.isSubmitted });
  const move = (text: string) => {
    const position = readPin(text);
    // Empty in a district without a region, so that the one from before isn't saved by mistake.
    update({ coordinates: text, ...(position && !chosenByHand && { region: drawnRegion(position) }) });
  };
  const choose = (slug: string) => {
    setChosenByHand(slug !== "" && slug !== drawnRegion(pin));
    update({ region: slug });
  };
  const clear = () => {
    setChosenByHand(false);
    update({ region: "", coordinates: "" });
  };

  return (
    <FormSection
      title="Place on the map"
      icon={MapPin}
      description="Shows the package as a pin on the home page's map of Nepal. Leave it empty for trips that shouldn't be there, such as those in Tibet or Bhutan."
    >
      <div className="sm:col-span-2">
        <NepalMapPicker pin={pin} region={region} onPlace={(position) => move(formatCoordinates(position))} />
      </div>
      <Input
        id="mapCoordinates"
        label="Coordinates"
        placeholder="28.5300, 83.8780"
        hint="Click the map, or right-click a place in Google Maps to copy these."
        error={errors?.coordinates?.message}
        {...register("mapLocation.coordinates")}
        value={coordinates}
        onChange={(event) => move(event.target.value)}
      />
      <Select
        id="mapRegion"
        label="Region"
        placeholder="Choose a region"
        hint="Filled in from the pin. Choose it yourself in the pale districts, or if the trek belongs to a neighbouring region."
        options={REGION_OPTIONS}
        error={errors?.region?.message}
        {...register("mapLocation.region")}
        value={region}
        onChange={(event) => choose(event.target.value)}
      />
      {(region || coordinates) && (
        <div className="sm:col-span-2">
          <Button type="button" variant="secondary" size="sm" onClick={clear}>
            Take off the map
          </Button>
        </div>
      )}
    </FormSection>
  );
}
