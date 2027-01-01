import { sendToApi } from "@/lib/api/send-to-api";
import type { PromoCode } from "../types/booking.types";

const FAILED = "We couldn’t check that code. Please try again.";

/** Asked of the API, so that the codes themselves are never on the page. */
export const checkPromoCode = (code: string, packageSlug: string) => sendToApi<PromoCode>("/booking-options/promo-code", { code, packageSlug }, { failed: FAILED, explained: [404, 429] });
