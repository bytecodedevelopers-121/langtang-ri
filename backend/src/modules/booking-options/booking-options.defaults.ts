import type { BookingOptionsData } from './types';

/** From the design. Staff check these and open booking in the admin; the website takes none until then. */
export const defaultBookingOptions: BookingOptionsData = {
  isOpen: false,
  maxTravelers: 10,
  deposits: [10, 20],
  cardFeePercent: 4,
};
