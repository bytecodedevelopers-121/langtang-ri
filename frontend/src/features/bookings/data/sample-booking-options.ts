import type { BookingOptions } from "../types/booking.types";

/** From the design, for working on the site without the API. The live site only ever uses what the API answers. */
export const sampleBookingOptions: BookingOptions = {
  isOpen: false,
  maxTravelers: 10,
  deposits: [10, 20],
  cardFeePercent: 4,
  hasPromoCodes: true,
};
