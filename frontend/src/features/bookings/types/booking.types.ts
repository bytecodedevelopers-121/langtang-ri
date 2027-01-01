/** Set in the admin under Booking Options. */
export interface BookingOptions {
  /** Whether the API takes bookings. */
  isOpen: boolean;
  maxTravelers: number;
  /** Percentages to choose from, lowest first. Paying in full is always possible. */
  deposits: number[];
  cardFeePercent: number;
  hasPromoCodes: boolean;
}

/** What a valid code takes off. */
export interface PromoCode {
  code: string;
  /** A percentage, or US dollars off the whole booking. */
  type: "PERCENT" | "FIXED";
  value: number;
  /** The most that a percentage takes off, in US dollars. */
  maxDiscount: number | null;
  /** Below this, before the discount, it takes off nothing. */
  minSubtotal: number;
}

/** The percentage of a deposit, or null to pay in full. */
export type PaymentChoice = number | null;
