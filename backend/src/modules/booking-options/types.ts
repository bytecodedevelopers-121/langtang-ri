export interface AddOn {
  /** Stays the same when it is renamed. */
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

export interface PromoCode {
  code: string;
  percent: number;
}

export interface BookingOptionsData {
  /** Whether the website takes bookings. */
  isOpen: boolean;
  maxTravelers: number;
  /** Percentages, lowest first. */
  deposits: number[];
  cardFeePercent: number;
  addOns: AddOn[];
  /** Smallest group first. */
  groupDiscounts: GroupDiscount[];
  promoCodes: PromoCode[];
}
