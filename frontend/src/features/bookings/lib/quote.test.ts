import { describe, expect, it } from "vitest";
import { sampleBookingOptions as options } from "../data/sample-booking-options";
import { priceOn, quote } from "./quote";

const base = { price: 1225, travelers: 2, addOnIds: [], promoPercent: 0, payment: "deposit" as const, options };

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
    expect(quote({ ...base, payment: "full" })).toMatchObject({ payNow: 2450, cardFee: 98, dueNow: 2548, balance: 0 });
  });
});
