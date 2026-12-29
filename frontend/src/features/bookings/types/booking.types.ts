export interface AddOn {
  id: string;
  name: string;
  description: string;
  /** US dollars. */
  price: number;
  /** Charged for each traveller instead of once. */
  perPerson: boolean;
}

export interface GroupDiscount {
  minTravelers: number;
  percent: number;
}

/** Set in the admin under Booking Options. */
export interface BookingOptions {
  /** Whether the API takes bookings. */
  isOpen: boolean;
  maxTravelers: number;
  /** Percentages to choose from, lowest first. Paying in full is always possible. */
  deposits: number[];
  cardFeePercent: number;
  addOns: AddOn[];
  /** Smallest group first. */
  groupDiscounts: GroupDiscount[];
  hasPromoCodes: boolean;
}

export interface PromoCode {
  code: string;
  percent: number;
}

/** The percentage of a deposit, or null to pay in full. */
export type PaymentChoice = number | null;
