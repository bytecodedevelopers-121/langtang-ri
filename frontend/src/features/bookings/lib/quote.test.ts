import { describe, expect, it } from "vitest";
import { sampleBookingOptions as options } from "../data/sample-booking-options";
import { groupPricesOn, groupRates, lowestRate, priceOn, quote } from "./quote";

const base = { price: 1225, groupPrices: [], travelers: 2, addOnIds: [], promoPercent: 0, payment: 20, options };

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
    expect(quote(base)).toEqual({ rate: 1225, packageSubtotal: 2450, addOnsSubtotal: 0, promoDiscount: 0, total: 2450, payNow: 490, cardFee: 20, dueNow: 510, balance: 1960 });
  });

  it("charges add-ons once or per traveler, and takes the promo off the whole trip", () => {
    const result = quote({ ...base, addOnIds: ["porter", "helicopter"], promoPercent: 5 });
    expect(result).toMatchObject({ addOnsSubtotal: 880, promoDiscount: 166.5, total: 3163.5, payNow: 633 });
    expect(result.payNow + result.balance).toBe(3163.5);
  });

  it("lowers the rate for groups, and leaves no balance when paid in full", () => {
    expect([3, 4, 6, 7].map((travelers) => quote({ ...base, travelers }).rate)).toEqual([1225, 1163.75, 1163.75, 1102.5]);
    expect(quote({ ...base, payment: null })).toMatchObject({ payNow: 2450, cardFee: 98, dueNow: 2548, balance: 0 });
  });

  it("works out a smaller deposit", () => {
    expect(quote({ ...base, payment: 10 })).toMatchObject({ total: 2450, payNow: 245, cardFee: 10, dueNow: 255, balance: 2205 });
  });
});

describe("groupRates", () => {
  it("lists every size of group, and nothing without discounts", () => {
    expect(groupRates(1000, options, [])).toEqual([{ size: "1–3 travelers", from: 1, to: 3, rate: 1000 }, { size: "4–6 travelers", from: 4, to: 6, rate: 950 }, { size: "7–10 travelers", from: 7, to: 10, rate: 900 }]);
    expect(groupRates(1000, { ...options, groupDiscounts: [{ minTravelers: 2, percent: 5 }, { minTravelers: 10, percent: 8 }] }, []).map(({ size }) => size)).toEqual(["1 traveler", "2–9 travelers", "10 travelers"]);
    expect(groupRates(1000, { ...options, groupDiscounts: [] }, [])).toEqual([]);
  });
});

describe("a package's own group prices", () => {
  const groupPrices = [{ minPeople: 2, maxPeople: 3, price: 1200, offerPrice: 1100 }, { minPeople: 4, maxPeople: 6, price: 1000, offerPrice: null }];

  it("replace the group discounts, and the last one holds for larger groups", () => {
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

describe("lowestRate", () => {
  it("looks at group sizes and at departures that still have seats", () => {
    const departure = (price: number, spotsLeft: number) => ({ startDate: "2027-01-17", endDate: "2027-01-24", price, hasOwnPrice: true, spotsLeft });
    expect(lowestRate(1000, [], [], options)).toBe(900);
    expect(lowestRate(1000, [departure(850, 2), departure(500, 0)], [], options)).toBe(850);
  });
});
