import { sendToApi } from "@/lib/api/send-to-api";

/** Mirrors backend/src/modules/booking/dto/create-booking.dto.ts. */
export interface NewBooking {
  /** The same for every try at sending one booking, so that it is saved only once. See `newSubmissionId`. */
  submissionId: string;
  packageSlug: string;
  /** Joining a group departure, which takes seats on it. Otherwise a private trip. */
  isGroupDate: boolean;
  startDate: string;
  travelers: number;
  addOnIds: string[];
  promoCode: string | null;
  /** Null to pay in full. */
  depositPercent: number | null;
  /** The total on screen. The API refuses the booking if the real one is different. */
  total: number;
  fullName: string;
  email: string;
  country: string;
  phone: string;
  whatsapp: string;
  notes: string;
  acceptsTerms: boolean;
  captchaToken?: string;
}

/** `promoProblem` says why the code was refused, when that is what went wrong. */
export type BookingResult = { reference: string } | { error: string; status?: number; promoProblem?: string };

/** Not `crypto.randomUUID`, which browsers offer on https only. */
export const newSubmissionId = (): string => Array.from(crypto.getRandomValues(new Uint8Array(16)), (byte) => byte.toString(16).padStart(2, "0")).join("");

const FAILED = "We couldn’t save your booking. Please check your details and your connection, then try again.";
// The API words these for the traveller: the package has gone, the price or places changed, the captcha didn't pass, or too many tries.
const EXPLAINED = [403, 404, 409, 429];

export async function createBooking(booking: NewBooking): Promise<BookingResult> {
  const result = await sendToApi<{ reference: string }>("/bookings", booking, { failed: FAILED, explained: EXPLAINED });
  if (!("error" in result)) return { reference: result.data.reference };
  return { error: result.error, status: result.status, promoProblem: result.errors?.find(({ field }) => field === "promoCode")?.message };
}
