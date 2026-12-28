/**
 * What a booking can include and cost, in US dollars. The website shows its own copy, in
 * frontend/src/features/bookings/data/sample-booking-options.ts: change both together.
 * If they ever differ, bookings are refused rather than saved at a price nobody saw.
 */
export const bookingOptions = {
  maxTravelers: 10,
  depositPercent: 20,
  cardFeePercent: 4,
  addOns: [
    { id: 'porter', name: 'Dedicated Personal Porter (Up to 20 kg)', price: 180, perPerson: false },
    { id: 'helicopter', name: 'Kathmandu to Lukla Helicopter Upgrade (One-Way)', price: 350, perPerson: true },
    { id: 'extra-night', name: 'Extra Night in Kathmandu (3-Star Hotel, B&B)', price: 65, perPerson: true },
  ],
  /** Smallest group first. */
  groupDiscounts: [
    { minTravelers: 1, percent: 0 },
    { minTravelers: 4, percent: 5 },
    { minTravelers: 7, percent: 10 },
  ],
  promoCodes: [{ code: 'LANGTANG5', percent: 5 }],
};

export type AddOn = (typeof bookingOptions.addOns)[number];
