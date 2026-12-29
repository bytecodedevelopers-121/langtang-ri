import { sendToApi } from "@/lib/api/send-to-api";

/** Mirrors backend/src/modules/booking/dto/create-booking.dto.ts. */
export interface NewBooking {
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
}

export type BookingResult = { reference: string } | { error: string };

const FAILED = "We couldn’t save your booking. Please check your details and your connection, then try again.";
// The API words these for the traveller: the package has gone, the price or places changed, or too many tries.
const EXPLAINED = [404, 409, 429];

export async function createBooking(booking: NewBooking): Promise<BookingResult> {
  const result = await sendToApi<{ reference: string }>("/bookings", booking, { failed: FAILED, explained: EXPLAINED });
  return "error" in result ? result : { reference: result.data.reference };
}
