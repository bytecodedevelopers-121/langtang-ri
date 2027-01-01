export interface BookingOptionsChanges {
  /** Whether the website takes bookings. */
  isOpen: boolean;
  maxTravelers: number;
  /** Percentages, lowest first. */
  deposits: number[];
  cardFeePercent: number;
}

export interface BookingOptions extends BookingOptionsChanges {
  /** Sent back with a save, so that nobody overwrites someone else's. */
  version: number;
  /** Null until the first save. */
  updatedAt: string | null;
  updatedBy: string | null;
}
