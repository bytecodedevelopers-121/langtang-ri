import type { BookingOptions } from "../types/booking.types";

/** From the design, for working on the site without the API. The live site only ever uses what the API answers. */
export const sampleBookingOptions: BookingOptions = {
  isOpen: false,
  maxTravelers: 10,
  deposits: [10, 20],
  cardFeePercent: 4,
  addOns: [
    { id: "porter", name: "Dedicated Personal Porter (Up to 20 kg)", description: "1 shared porter per 2 trekkers is already included; add an extra private porter.", price: 180, perPerson: false },
    { id: "helicopter", name: "Kathmandu to Lukla Helicopter Upgrade (One-Way)", description: "Skip fixed-wing weather delays with a scenic shared helicopter transfer.", price: 350, perPerson: true },
    { id: "extra-night", name: "Extra Night in Kathmandu (3-Star Hotel, B&B)", description: "Add an extra acclimatization or rest night before or after your trek.", price: 65, perPerson: true },
  ],
  groupDiscounts: [
    { minTravelers: 4, percent: 5 },
    { minTravelers: 7, percent: 10 },
  ],
  hasPromoCodes: true,
};
