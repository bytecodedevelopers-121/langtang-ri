export interface BookingOptionsData {
  /** Whether the website takes bookings. */
  isOpen: boolean;
  maxTravelers: number;
  /** Percentages, lowest first. */
  deposits: number[];
  cardFeePercent: number;
}
