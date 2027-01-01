import { describe, expect, it } from "vitest";
import { sampleBookingOptions as options } from "../data/sample-booking-options";
import { buildSamplePackageDetails } from "@/features/packages/data/sample-package-details";
import { bestGroupRate, extraQuantity, groupPricesOn, groupRates, lowestRate, priceOn, promoDiscountOn, quote } from "./quote";

const { extras } = buildSamplePackageDetails(new Date(), 11, 1225);
const base = { price: 1225, groupPrices: [], travelers: 2, extras, addOnIds: [], promo: null, payment: 20, options };

const fivePercent = { code: "LANGTANG5", type: "PERCENT", value: 5, maxDiscount: null, minSubtotal: 0 } as const;

describe("priceOn", () => {
  it("uses the departure's own price, and the package price on any other date", () => {
    const departures = [{ startDate: "2027-01-17", price: 650 }];
    expect(priceOn("2027-01-17", 690, departures)).toBe(650);
    expect(priceOn("2027-01-18", 690, departures)).toBe(690);
    expect(priceOn("", 690, departures)).toBe(690);
  });
});

describe("quote", () => {
  it("matches the design's example", () => {
    expect(quote(base)).toEqual({ rate: 1225, packageSubtotal: 2450, addOns: [], addOnsSubtotal: 0, promoDiscount: 0, total: 2450, payNow: 490, cardFee: 20, dueNow: 510, balance: 1960 });
  });

  it("charges add-ons once or per traveler, and takes the promo off the whole trip", () => {
    const result = quote({ ...base, addOnIds: ["porter", "helicopter"], promo: fivePercent });
    expect(result).toMatchObject({ addOnsSubtotal: 880, promoDiscount: 166.5, total: 3163.5, payNow: 633 });
    expect(result.payNow + result.balance).toBe(3163.5);
  });

  it("charges an add-on for each room that is shared, up to its limit", () => {
    const room = { chargeBy: "ROOM", peoplePerRoom: 2, maxQuantity: null } as const;
    expect([1, 2, 3, 5].map((travelers) => extraQuantity(room, travelers))).toEqual([1, 1, 2, 3]);
    expect(extraQuantity({ ...room, maxQuantity: 2 }, 9)).toBe(2);
    expect(extraQuantity({ ...room, chargeBy: "PERSON", maxQuantity: 4 }, 3)).toBe(3);
    expect(extraQuantity({ ...room, chargeBy: "FLAT", maxQuantity: 4 }, 3)).toBe(1);
    expect(quote({ ...base, travelers: 3, addOnIds: ["extra-night", "gone"] })).toMatchObject({ addOns: [{ id: "extra-night", quantity: 2 }], addOnsSubtotal: 260, total: 3935 });
  });

  it("charges every size of group the same without group prices, and leaves no balance when paid in full", () => {
    expect([3, 4, 6, 7].map((travelers) => quote({ ...base, travelers }).rate)).toEqual([1225, 1225, 1225, 1225]);
    expect(quote({ ...base, payment: null })).toMatchObject({ payNow: 2450, cardFee: 98, dueNow: 2548, balance: 0 });
  });

  it("works out a smaller deposit", () => {
    expect(quote({ ...base, payment: 10 })).toMatchObject({ total: 2450, payNow: 245, cardFee: 10, dueNow: 255, balance: 2205 });
  });
});

describe("promoDiscountOn", () => {
  // The same cases as in backend/src/modules/booking/booking-quote.test.ts: both must come to the same cent.
  it.each([
    [{ type: "PERCENT", value: 5, maxDiscount: null, minSubtotal: 0 }, 3330, 166.5],
    [{ type: "PERCENT", value: 7.25, maxDiscount: null, minSubtotal: 0 }, 1333.33, 96.67],
    [{ type: "PERCENT", value: 50, maxDiscount: 200, minSubtotal: 0 }, 1000, 200],
    [{ type: "PERCENT", value: 10, maxDiscount: 200, minSubtotal: 0 }, 1000, 100],
    [{ type: "FIXED", value: 50, maxDiscount: null, minSubtotal: 500 }, 500, 50],
    [{ type: "FIXED", value: 50, maxDiscount: null, minSubtotal: 500 }, 499.99, 0],
    [{ type: "PERCENT", value: 10, maxDiscount: null, minSubtotal: 0.3 }, 0.1 + 0.2, 0.03],
    [null, 1000, 0],
  ] as const)("takes the right amount off: %j on %d", (promo, subtotal, discount) => {
    expect(promoDiscountOn(promo && { code: "X", ...promo }, subtotal)).toBe(discount);
  });
});

describe("groupRates", () => {
  it("lists every size of group that can book, and nothing without group prices", () => {
    const row = (minPeople: number, maxPeople: number, price: number) => ({ minPeople, maxPeople, price, offerPrice: null });
    expect(groupRates(1000, options, [row(4, 6, 950), row(7, 12, 900), row(13, 20, 800)])).toEqual([{ size: "1–3 travelers", from: 1, to: 3, rate: 1000 }, { size: "4–6 travelers", from: 4, to: 6, rate: 950 }, { size: "7–10 travelers", from: 7, to: 10, rate: 900 }]);
    expect(groupRates(1000, options, [])).toEqual([]);
  });
});

describe("a package's own group prices", () => {
  const groupPrices = [{ minPeople: 2, maxPeople: 3, price: 1200, offerPrice: 1100 }, { minPeople: 4, maxPeople: 6, price: 1000, offerPrice: null }];

  it("replace its price, and the last one holds for larger groups", () => {
    expect([1, 2, 3, 4, 8].map((travelers) => quote({ ...base, groupPrices, travelers }).rate)).toEqual([1225, 1100, 1100, 1000, 1000]);
    expect(groupRates(1225, options, groupPrices)).toMatchObject([{ size: "1 traveler", rate: 1225 }, { size: "2–3 travelers", rate: 1100 }, { size: "4–10 travelers", rate: 1000 }]);
  });

  it("don't apply on a departure with its own price", () => {
    const departures = [{ startDate: "2027-01-17", hasOwnPrice: true }, { startDate: "2027-01-24", hasOwnPrice: false }];
    expect(groupPricesOn("2027-01-17", groupPrices, departures)).toEqual([]);
    expect(groupPricesOn("2027-01-24", groupPrices, departures)).toBe(groupPrices);
    expect(groupPricesOn("", groupPrices, departures)).toBe(groupPrices);
  });
});

describe("bestGroupRate", () => {
  it("finds the size of group that pays the least", () => {
    expect(bestGroupRate(1225, options, [{ minPeople: 2, maxPeople: 3, price: 1200, offerPrice: 1000 }, { minPeople: 4, maxPeople: 6, price: 1100, offerPrice: null }])).toMatchObject({ size: "2–3 travelers", rate: 1000 });
  });

  it("finds none when a bigger group saves nothing", () => {
    expect(bestGroupRate(1000, options, [])).toBeUndefined();
    expect(bestGroupRate(1000, options, [{ minPeople: 2, maxPeople: 10, price: 1000, offerPrice: null }])).toBeUndefined();
  });
});

describe("lowestRate", () => {
  it("looks at group sizes and at departures that still have seats", () => {
    const departure = (price: number, spotsLeft: number) => ({ startDate: "2027-01-17", endDate: "2027-01-24", price, hasOwnPrice: true, spotsLeft });
    expect(lowestRate(1000, [], [], options)).toBe(1000);
    expect(lowestRate(1000, [], [{ minPeople: 4, maxPeople: 6, price: 900, offerPrice: null }], options)).toBe(900);
    expect(lowestRate(1000, [departure(850, 2), departure(500, 0)], [], options)).toBe(850);
  });
});
