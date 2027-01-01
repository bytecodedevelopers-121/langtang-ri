import type { AddressInfo } from 'node:net';
import type { Server } from 'node:http';
import bcrypt from 'bcrypt';
import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import app from '../src/app';
import prisma from '../src/config/prisma';
import { couponState } from '../src/modules/coupon/coupon-rules';

const PASSWORD = 'Correct-horse-1';
let server: Server;
let base: string;
let ip = 1;
let trip: { id: string; slug: string };
let otherTrip: { id: string; slug: string };
const tokens: Record<string, string> = {};

/** Every call comes from another address, because of the limits on bookings and codes. */
async function call(method: string, url: string, body?: unknown, as?: string) {
  const res = await fetch(base + url, {
    method,
    headers: { 'Content-Type': 'application/json', 'X-Forwarded-For': `10.20.${ip >> 8}.${ip++ & 255}`, ...(as ? { Authorization: `Bearer ${tokens[as]}` } : {}) },
    body: body ? JSON.stringify(body) : undefined,
  });
  return { status: res.status, body: await res.json() };
}

const day = (offset: number) => new Date(Date.now() + offset * 86_400_000).toISOString().slice(0, 10);
const START = day(40);

async function clear() {
  await prisma.booking.deleteMany();
  await prisma.coupon.deleteMany();
}

async function clearAll() {
  await clear();
  await prisma.bookingOptions.deleteMany();
  await prisma.package.deleteMany();
  await prisma.activity.deleteMany();
  await prisma.destination.deleteMany();
  await prisma.user.deleteMany();
  await prisma.role.deleteMany();
  await prisma.permission.deleteMany();
}

beforeAll(async () => {
  await clearAll();
  const names = ['create:coupon', 'read:coupon', 'update:coupon', 'delete:coupon', 'read:booking', 'update:booking', 'delete:booking'];
  const permissions = names.map((name) => ({ name, action: name.split(':')[0], subject: name.split(':')[1] }));
  for (const [key, create] of [['manager', permissions], ['basic', []]] as const) {
    const role = await prisma.role.create({ data: { name: key, permissions: { create: [...create] } } });
    await prisma.user.create({ data: { email: `${key}@example.com`, password: await bcrypt.hash(PASSWORD, 4), roleId: role.id } });
  }
  const destination = await prisma.destination.create({ data: { slug: 'nepal', name: 'Nepal' } });
  const activity = await prisma.activity.create({ data: { slug: 'trekking', name: 'Trekking' } });
  const make = (slug: string) =>
    prisma.package.create({
      data: {
        slug, name: slug, price: 1000, durationDays: 7, destinationId: destination.id, activityId: activity.id,
        departures: { create: { startDate: new Date(START), spotsLeft: 50 } },
      },
    });
  [trip, otherTrip] = [await make('langtang'), await make('everest')];
  await prisma.bookingOptions.create({ data: { isOpen: true, maxTravelers: 10, deposits: [20], cardFeePercent: 0 } });

  server = app.listen(0);
  await new Promise((resolve) => server.once('listening', resolve));
  base = `http://127.0.0.1:${(server.address() as AddressInfo).port}/api`;
  for (const key of ['manager', 'basic']) tokens[key] = (await call('POST', '/auth/login', { email: `${key}@example.com`, password: PASSWORD })).body.data.accessToken;
});

beforeEach(async () => {
  await clear();
  await prisma.packageDeparture.updateMany({ data: { spotsLeft: 50 } });
});

afterAll(async () => {
  await clearAll();
  server?.close();
  await prisma.$disconnect();
});

const TEN_PERCENT = { code: 'save10', name: 'Newsletter', type: 'PERCENT', value: 10, isActive: true };
const make = async (changes: object = {}) => {
  const res = await call('POST', '/coupons', { ...TEN_PERCENT, ...changes }, 'manager');
  expect(res.status, JSON.stringify(res.body)).toBe(201);
  return res.body.data;
};
const get = async (id: string) => (await call('GET', `/coupons/${id}`, undefined, 'manager')).body.data;
const check = (code: string, packageSlug?: string) => call('POST', '/booking-options/promo-code', { code, packageSlug });
/** One traveller on a trip of US$1000, so US$900 with TEN_PERCENT. */
const book = (changes: object = {}) =>
  call('POST', '/bookings', {
    packageSlug: trip.slug, isGroupDate: true, startDate: START, travelers: 1, addOnIds: [], promoCode: 'SAVE10', depositPercent: null, total: 900,
    fullName: 'Test Person', email: 'a@example.com', country: 'NP', phone: '+977 555 234 5678', notes: '', acceptsTerms: true, ...changes,
  });
const placesLeft = async () => (await prisma.packageDeparture.findFirstOrThrow({ where: { packageId: trip.id } })).spotsLeft;
const idOf = async (reference: string) => (await prisma.booking.findUniqueOrThrow({ where: { reference } })).id;
const setStatus = (id: string, status: string) => call('PATCH', `/bookings/${id}`, { status }, 'manager');
const statuses = (results: { status: number }[]) => results.map(({ status }) => status).sort();

describe('staff', () => {
  it('need the permission, and can make, find, change and delete coupons', async () => {
    expect((await call('GET', '/coupons')).status).toBe(401);
    expect((await call('GET', '/coupons', undefined, 'basic')).status).toBe(403);
    expect((await call('POST', '/coupons', TEN_PERCENT, 'basic')).status).toBe(403);

    const coupon = await make({ packageIds: [trip.id], startsOn: day(-5), endsOn: day(5), maxUses: 3 });
    expect(coupon).toMatchObject({ code: 'SAVE10', value: 10, packages: [{ id: trip.id }], startsOn: day(-5), endsOn: day(5), usedCount: 0, totalDiscount: 0, state: 'active', version: 1, updatedBy: 'manager@example.com' });
    expect((await call('GET', '/coupons?search=newsl', undefined, 'manager')).body.data.items).toHaveLength(1);
    expect((await call('GET', '/coupons?search=zzz', undefined, 'manager')).body.data.items).toHaveLength(0);
    expect((await call('POST', '/coupons', { ...TEN_PERCENT, code: 'Save10' }, 'manager')).status).toBe(409);

    const save = (changes: object) => call('PUT', `/coupons/${coupon.id}`, { ...TEN_PERCENT, version: 1, ...changes }, 'manager');
    expect(statuses(await Promise.all([save({ value: 12 }), save({ value: 15 })]))).toEqual([200, 409]);
    expect(await get(coupon.id)).toMatchObject({ version: 2, packages: null });
    expect((await call('DELETE', `/coupons/${coupon.id}`, undefined, 'manager')).status).toBe(200);
    expect((await call('GET', `/coupons/${coupon.id}`, undefined, 'manager')).status).toBe(404);
  });

  it('can list them by state, as each is shown', async () => {
    const rules: Record<string, object[]> = {
      off: [{ isActive: false }, { isActive: false, endsOn: new Date(day(-3)) }],
      scheduled: [{ startsOn: new Date(day(3)) }],
      ended: [{ endsOn: new Date(day(-3)) }, { startsOn: new Date(day(-9)), endsOn: new Date(day(-3)), maxUses: 1, usedCount: 1 }],
      'used-up': [{ maxUses: 2, usedCount: 2 }, { maxUses: 2, usedCount: 3, startsOn: new Date(day(-3)), endsOn: new Date(day(3)) }],
      active: [{}, { maxUses: 2, usedCount: 1 }, { startsOn: new Date(day(-3)), endsOn: new Date(day(3)) }],
    };
    for (const [state, list] of Object.entries(rules)) {
      for (const [index, rule] of list.entries()) await prisma.coupon.create({ data: { code: `${state.toUpperCase()}-${index}`, name: 'x', type: 'PERCENT', value: 5, ...rule } });
    }
    for (const [state, list] of Object.entries(rules)) {
      const { items } = (await call('GET', `/coupons?state=${state}`, undefined, 'manager')).body.data;
      expect(items.map((item: { state: string }) => item.state), state).toEqual(list.map(() => state));
    }
    expect((await call('GET', '/coupons?state=nope', undefined, 'manager')).status).toBe(400);
  });

  it('are told which field is wrong', async () => {
    for (const [changes, field] of [
      [{ code: 'A B' }, 'code'], [{ value: 51 }, 'value'], [{ value: 0 }, 'value'], [{ type: 'FIXED', value: 50, minSubtotal: 99 }, 'minSubtotal'],
      [{ type: 'FIXED', value: 50, minSubtotal: 100, maxDiscount: 10 }, 'maxDiscount'], [{ startsOn: day(2), endsOn: day(1) }, 'endsOn'],
      [{ maxUses: 0 }, 'maxUses'], [{ maxUsesPerCustomer: 1.5 }, 'maxUsesPerCustomer'], [{ packageIds: [] }, 'packageIds'],
    ] as [object, string][]) {
      const res = await call('POST', '/coupons', { ...TEN_PERCENT, ...changes }, 'manager');
      expect([res.status, res.body.errors?.[0]?.field], JSON.stringify(changes)).toEqual([400, field]);
    }
    expect((await call('POST', '/coupons', { ...TEN_PERCENT, packageIds: ['gone'] }, 'manager')).status).toBe(400);
  });

  it('can\'t delete a coupon with bookings or change its code, but can turn it off', async () => {
    const { id } = await make();
    expect((await book()).status).toBe(201);
    expect((await call('DELETE', `/coupons/${id}`, undefined, 'manager')).status).toBe(409);
    expect((await call('PUT', `/coupons/${id}`, { ...TEN_PERCENT, code: 'OTHER', version: 1 }, 'manager')).status).toBe(409);
    expect((await call('PUT', `/coupons/${id}`, { ...TEN_PERCENT, isActive: false, version: 1 }, 'manager')).body.data).toMatchObject({ state: 'off', usedCount: 1, bookings: 1, totalDiscount: 100 });
    expect((await call('GET', `/bookings?couponId=${id}`, undefined, 'manager')).body.data.items).toMatchObject([{ discount: 100, total: 900 }]);
  });
});

describe('a code', () => {
  it('is refused, with the reason, by the check and by the booking', async () => {
    const message = async (changes: object) => {
      await clear();
      await make(changes);
      const [checked, booked] = [await check('save10', trip.slug), await book()];
      expect([checked.status, booked.status]).toEqual([404, 409]);
      expect(booked.body.errors).toEqual([{ field: 'promoCode', message: checked.body.message }]);
      return checked.body.message;
    };
    // These two give nothing away.
    expect(await message({ isActive: false })).toBe('That code isn’t valid.');
    expect(await message({ startsOn: day(3) })).toBe('That code isn’t valid.');
    expect(await message({ endsOn: day(-3) })).toBe('That code has expired.');
    expect(await message({ packageIds: [otherTrip.id] })).toBe('That code isn’t for this trip.');
    expect((await book({ promoCode: 'NOPE' })).body.errors[0].field).toBe('promoCode');
    expect(await prisma.booking.count()).toBe(0);
    expect(await placesLeft()).toBe(50);
  });

  it('starts and ends at midnight in Nepal', () => {
    vi.useFakeTimers({ toFake: ['Date'] });
    try {
      const rules = { isActive: true, startsOn: new Date('2027-03-10'), endsOn: new Date('2027-03-10'), maxUses: null, usedCount: 0 };
      // Nepal is 5 hours and 45 minutes ahead of UTC.
      for (const [time, state] of [['2027-03-09T18:14:59Z', 'scheduled'], ['2027-03-09T18:15:00Z', 'active'], ['2027-03-10T18:14:59Z', 'active'], ['2027-03-10T18:15:00Z', 'ended']]) {
        vi.setSystemTime(new Date(time));
        expect(couponState(rules), time).toBe(state);
      }
    } finally {
      vi.useRealTimers();
    }
  });

  it('can take off a fixed amount, from a minimum', async () => {
    await make({ type: 'FIXED', value: 300, minSubtotal: 1500 });
    const low = await book({ total: 1000 });
    expect([low.status, low.body.errors[0].message]).toEqual([409, 'That code is for bookings of at least US$1500.']);
    const { reference } = (await book({ travelers: 2, total: 1700 })).body.data;
    expect(await prisma.booking.findUniqueOrThrow({ where: { reference } }).then(({ discount, total }) => [Number(discount), Number(total)])).toEqual([300, 1700]);
  });

  it('doesn\'t open to every trip when its only package is deleted', async () => {
    const extra = await prisma.package.create({ data: { slug: 'short-lived', name: 'x', price: 1, durationDays: 1, destinationId: (await prisma.destination.findFirstOrThrow()).id, activityId: (await prisma.activity.findFirstOrThrow()).id } });
    await make({ packageIds: [extra.id] });
    await prisma.package.delete({ where: { id: extra.id } });
    expect((await check('save10', trip.slug)).status).toBe(404);
  });
});

describe('the uses of a coupon', () => {
  it('never go over the limit, and a refused booking keeps no places', async () => {
    const { id } = await make({ maxUses: 3 });
    const results = await Promise.all(Array.from({ length: 12 }, (_, i) => book({ email: `p${i}@example.com` })));
    expect(statuses(results)).toEqual([201, 201, 201, ...Array(9).fill(409)]);
    expect(results.filter(({ status }) => status === 409).every(({ body }) => body.errors[0].message === 'That code has been used up.')).toBe(true);
    expect(await get(id)).toMatchObject({ usedCount: 3, state: 'used-up', totalDiscount: 300 });
    expect(await placesLeft()).toBe(47);
  });

  it('are limited for each email address, whatever its capitals', async () => {
    const { id } = await make({ maxUsesPerCustomer: 1 });
    const results = await Promise.all(['a_b@example.com', 'A_B@example.com', 'a_b@Example.com'].map((email) => book({ email })));
    expect(statuses(results)).toEqual([201, 409, 409]);
    // The _ isn't any letter.
    expect((await book({ email: 'axb@example.com' })).status).toBe(201);
    expect((await get(id)).usedCount).toBe(2);
    expect(await placesLeft()).toBe(48);
  });

  it('count a booking that is sent twice once', async () => {
    const { id } = await make({ maxUses: 1 });
    const again = { submissionId: 'c'.repeat(32) };
    const results = [...(await Promise.all([book(again), book(again), book(again)])), await book(again)];
    expect(new Set(results.map(({ body }) => body.data.reference)).size).toBe(1);
    expect((await get(id)).usedCount).toBe(1);
    expect(await placesLeft()).toBe(49);
  });

  it('come back once when a booking is cancelled or deleted, and are taken again when it is reopened', async () => {
    const { id } = await make({ maxUses: 1 });
    const first = await idOf((await book({ isGroupDate: false })).body.data.reference);
    expect((await book()).status).toBe(409);
    await setStatus(first, 'CONFIRMED');
    expect((await get(id)).usedCount).toBe(1);
    await Promise.all([setStatus(first, 'CANCELLED'), setStatus(first, 'CANCELLED')]);
    expect((await get(id)).usedCount).toBe(0);

    const second = await idOf((await book()).body.data.reference);
    // Its price was agreed, so it may go over the limit.
    expect((await setStatus(first, 'CONFIRMED')).status).toBe(200);
    expect((await get(id)).usedCount).toBe(2);
    await setStatus(first, 'CANCELLED');
    await call('DELETE', `/bookings/${first}`, undefined, 'manager');
    expect((await get(id)).usedCount).toBe(1);
    await call('DELETE', `/bookings/${second}`, undefined, 'manager');
    expect(await get(id)).toMatchObject({ usedCount: 0, bookings: 0 });
    expect(await placesLeft()).toBe(50);
  });

  it('stay right while staff change the coupon and cancel bookings', async () => {
    const { id } = await make();
    const early = await Promise.all(Array.from({ length: 5 }, async () => idOf((await book()).body.data.reference)));
    const results = await Promise.all([
      ...early.map((booking) => setStatus(booking, 'CANCELLED')),
      ...Array.from({ length: 5 }, () => book()),
      call('PUT', `/coupons/${id}`, { ...TEN_PERCENT, value: 20, version: 1 }, 'manager'),
    ]);
    expect(results.every(({ status }) => [200, 201, 409].includes(status)), JSON.stringify(statuses(results))).toBe(true);
    const held = await prisma.booking.findMany({ where: { couponId: id, holdsCoupon: true } });
    expect((await get(id)).usedCount).toBe(held.length);
    expect(held.every(({ discount, total }) => Number(discount) === 100 && Number(total) === 900)).toBe(true);
    expect(await placesLeft()).toBe(50 - held.length);
  });
});
