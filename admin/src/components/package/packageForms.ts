import { z } from "zod";
import { formatCoordinates, isInNepal, parseCoordinates } from "@/lib/nepalMap/coordinates";
import { toLines } from "@/lib/textLines";
import type { MapLocation, PackageDetails } from "@/types/package";

/** The details are edited in several tabs. Each saves only its own parts. */
export interface DetailsFormProps {
  defaultValues: PackageDetails | null;
  onSubmit: (details: Partial<PackageDetails>) => Promise<boolean>;
}

/** Matches the limits in backend/src/modules/package/dto/package-details.dto.ts. */
export const linesField = (max: number) =>
  z
    .string()
    .refine((text) => toLines(text).length <= max, `Use at most ${max} lines`)
    .refine((text) => toLines(text).every((line) => line.length <= 300), "Each line can have at most 300 characters");

/** An empty number box reads as NaN. */
export const optionalNumber = { setValueAs: (value: unknown) => (value === "" || value === null || Number.isNaN(Number(value)) ? null : Number(value)) };

export const altitudeField = z.number("Enter a number").int("Enter a whole number").min(0, "Must be 0 or more").max(9000, "Must be 9000 or less");

/** Coordinates are kept as typed, so that unfinished ones can be corrected. Both fields are empty when the package isn't on the map. */
export const mapLocationField = z.object({ region: z.string(), coordinates: z.string().trim() }).superRefine(({ region, coordinates }, context) => {
  if (!region && !coordinates) return;
  const fail = (field: string, message: string) => context.addIssue({ code: "custom", path: [field], message });
  if (!region) fail("region", "Choose a region");
  const position = parseCoordinates(coordinates);
  if (!coordinates) fail("coordinates", "Click the map, or enter the coordinates");
  else if (!position) fail("coordinates", "Enter two numbers, e.g. 28.5300, 83.8780");
  else if (!isInNepal(position)) fail("coordinates", "This is outside Nepal. Latitude comes first, e.g. 28.5300, 83.8780");
});

export type MapLocationValues = z.infer<typeof mapLocationField>;

export const toMapLocationValues = (saved?: MapLocation | null): MapLocationValues =>
  saved ? { region: saved.region, coordinates: formatCoordinates(saved) } : { region: "", coordinates: "" };

export function fromMapLocationValues({ region, coordinates }: MapLocationValues): MapLocation | null {
  const position = parseCoordinates(coordinates);
  return region && position ? { region, ...position } : null;
}
