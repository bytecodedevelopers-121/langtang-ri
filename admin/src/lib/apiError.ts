import { isAxiosError } from "axios";

const DEFAULT_MESSAGE = "Something went wrong. Please try again.";

export function getErrorMessage(error: unknown, fallback = DEFAULT_MESSAGE): string {
  if (isAxiosError<{ message?: string }>(error)) {
    return error.response?.data?.message ?? fallback;
  }
  return fallback;
}

export function getErrorStatus(error: unknown): number | undefined {
  return isAxiosError(error) ? error.response?.status : undefined;
}

export interface FieldError {
  field: string;
  message: string;
}

// Populated by the backend's error middleware for Zod validation failures
// (statusCode 400) — lets forms highlight exactly which field failed instead
// of just showing the generic "Validation failed" message.
export function getFieldErrors(error: unknown): FieldError[] | undefined {
  return isAxiosError<{ errors?: FieldError[] }>(error) ? error.response?.data?.errors : undefined;
}

const MOST_LISTED = 3;

/** "itinerary.2.maxAltitude" becomes "Itinerary 3, max altitude". */
function fieldLabel(path: string): string {
  const words = path
    .split(".")
    .reduce((label, part) => (/^\d+$/.test(part) ? `${label} ${Number(part) + 1}` : `${label}${label && ", "}${part.replace(/([A-Z])/g, " $1").toLowerCase()}`), "");
  return words.charAt(0).toUpperCase() + words.slice(1);
}

/** Like `getErrorMessage`, but says which fields the server refused. */
export function getSaveErrorMessage(error: unknown): string {
  const fields = getFieldErrors(error) ?? [];
  if (fields.length === 0) return getErrorMessage(error);
  const listed = fields.slice(0, MOST_LISTED).map(({ field, message }) => `${field ? `${fieldLabel(field)}: ` : ""}${message.replace(/\.$/, "")}.`);
  const more = fields.length - listed.length;
  return ["Not saved.", ...listed, ...(more > 0 ? [`And ${more} more.`] : [])].join(" ");
}
