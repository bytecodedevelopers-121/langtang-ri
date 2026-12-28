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

export interface BookingOptions {
  maxTravelers: number;
  depositPercent: number;
  cardFeePercent: number;
  addOns: AddOn[];
  /** Smallest group first. */
  groupDiscounts: GroupDiscount[];
  promoCodes: { code: string; percent: number }[];
}

export type PaymentChoice = "deposit" | "full";
