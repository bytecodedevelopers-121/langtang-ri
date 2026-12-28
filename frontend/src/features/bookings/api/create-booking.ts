import type { ApiEnvelope } from "@/types/api.types";

/** Mirrors backend/src/modules/booking/dto/create-booking.dto.ts. */
export interface NewBooking {
  packageSlug: string;
  startDate: string;
  travelers: number;
  addOnIds: string[];
  promoCode: string | null;
  paymentChoice: "DEPOSIT" | "FULL";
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

/** Runs in the browser, so the API sees each visitor's own address when it limits repeated bookings. */
export async function createBooking(booking: NewBooking): Promise<BookingResult> {
  try {
    const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL?.replace(/\/+$/, "")}/bookings`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify(booking),
      signal: AbortSignal.timeout(20_000),
    });
    const { data, message } = (await response.json()) as ApiEnvelope<{ reference: string }>;
    if (response.ok && data) return { reference: data.reference };
    return { error: EXPLAINED.includes(response.status) ? message : FAILED };
  } catch {
    return { error: FAILED };
  }
}
