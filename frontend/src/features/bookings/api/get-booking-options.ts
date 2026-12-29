import "server-only";
import { apiGet } from "@/lib/api/api-client";
import { isProduction } from "@/lib/env";
import { sampleBookingOptions } from "../data/sample-booking-options";
import type { BookingOptions } from "../types/booking.types";

/** Cleared by backend/src/modules/booking-options on every save. */
export async function getBookingOptions(): Promise<BookingOptions> {
  try {
    return await apiGet<BookingOptions>("/booking-options", { tags: ["booking-options"] });
  } catch (error) {
    // On the live site the last good page stays up instead of showing example prices.
    if (isProduction) throw error;
    console.error(`[api] ${error instanceof Error ? error.message : String(error)}`);
    return sampleBookingOptions;
  }
}
