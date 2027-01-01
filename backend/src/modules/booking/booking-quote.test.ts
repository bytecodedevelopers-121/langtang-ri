import { describe, expect, it } from 'vitest';
import { couponDiscount, quoteBooking } from './booking-quote';

describe('couponDiscount', () => {
  // The same cases as in frontend/src/features/bookings/lib/quote.test.ts: both must come to the same cent.
  it.each([
    [{ type: 'PERCENT', value: 5, maxDiscount: null, minSubtotal: 0 }, 3330, 166.5],
    [{ type: 'PERCENT', value: 7.25, maxDiscount: null, minSubtotal: 0 }, 1333.33, 96.67],
    [{ type: 'PERCENT', value: 50, maxDiscount: 200, minSubtotal: 0 }, 1000, 200],
    [{ type: 'PERCENT', value: 10, maxDiscount: 200, minSubtotal: 0 }, 1000, 100],
    [{ type: 'FIXED', value: 50, maxDiscount: null, minSubtotal: 500 }, 500, 50],
    [{ type: 'FIXED', value: 50, maxDiscount: null, minSubtotal: 500 }, 499.99, 0],
    [{ type: 'PERCENT', value: 10, maxDiscount: null, minSubtotal: 0.3 }, 0.1 + 0.2, 0.03],
    [null, 1000, 0],
  ] as const)('takes the right amount off: %j on %d', (coupon, subtotal, discount) => {
    expect(couponDiscount(coupon, subtotal)).toBe(discount);
  });
});

describe('quoteBooking', () => {
  it('takes the coupon off the trip and its add-ons, before the deposit', () => {
    const coupon = { type: 'FIXED', value: 300, maxDiscount: null, minSubtotal: 600 } as const;
    expect(quoteBooking({ price: 1225, groupPrices: [], travelers: 2, addOns: [{ price: 180, quantity: 1 }], coupon, depositPercent: 20, cardFeePercent: 4 })).toEqual({
      rate: 1225, discount: 300, total: 2330, payNow: 466, cardFee: 19,
    });
  });
});
