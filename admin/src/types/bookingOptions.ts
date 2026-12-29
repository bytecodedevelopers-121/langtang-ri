export interface AddOn {
  /** Left out until a new one is saved. */
  id?: string;
  name: string;
  description: string;
  /** US dollars. */
  price: number;
  perPerson: boolean;
}

export interface BookingOptionsChanges {
  /** Whether the website takes bookings. */
  isOpen: boolean;
  maxTravelers: number;
  /** Percentages, lowest first. */
  deposits: number[];
  cardFeePercent: number;
  addOns: AddOn[];
  groupDiscounts: { minTravelers: number; percent: number }[];
  promoCodes: { code: string; percent: number }[];
}

export interface BookingOptions extends BookingOptionsChanges {
  /** Sent back with a save, so that nobody overwrites someone else's. */
  version: number;
  /** Null until the first save. */
  updatedAt: string | null;
  updatedBy: string | null;
}
