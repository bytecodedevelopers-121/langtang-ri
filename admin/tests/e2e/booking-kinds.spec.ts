import { expect, test, type Page } from "@playwright/test";
import { api, listOf, mockApi } from "./mock-api";

const base = {
  durationDays: 7, travelers: 2, total: 1380, amountPaid: 0, balance: 1380, paymentState: "unpaid", paymentChoice: "DEPOSIT", depositPercent: 20, payNow: 276, email: "test@example.com", country: "NP",
  phone: "+977 555 234 5678", whatsapp: null, notes: null, status: "NEW", staffNotes: null, createdAt: "2026-12-28T06:00:00.000Z", packageId: "p1", packageName: "Langtang Trek",
  package: { id: "p1", slug: "langtang", name: "Langtang Trek" }, charges: [{ label: "Langtang Trek (2 travellers)", amount: 1380 }], payments: [], invoice: null,
};
const bookings = [
  { ...base, id: "b1", reference: "LR-GROUP111", fullName: "Group Person", startDate: "2099-04-10", isGroupDate: true, placesHeld: 2 },
  { ...base, id: "b2", reference: "LR-GROUP222", fullName: "Later Person", startDate: "2099-05-10", isGroupDate: true, placesHeld: 2, status: "CONFIRMED", amountPaid: 380, balance: 1000, paymentState: "partial" },
  { ...base, id: "b3", reference: "LR-PRIVATE1", fullName: "Private Person", startDate: "2099-04-10", isGroupDate: false, placesHeld: 0 },
  { ...base, id: "b4", reference: "LR-OTHER111", fullName: "Other Person", startDate: "2099-04-10", isGroupDate: true, placesHeld: 2, packageId: "p2", packageName: "Everest Trek" },
];
const departure = (startDate: string) => ({ id: startDate, startDate, price: null, spotsLeft: 8, booked: 2, waiting: 2 });
const trek = {
  id: "p1", slug: "langtang", name: "Langtang Trek", imageUrl: null, price: 690, durationDays: 7, seasons: ["APR_MAY"], isFeatured: false, mapLocation: null, sortOrder: 0, isActive: true, metaTitle: null, metaDescription: null, imageAlt: null,
  destinationId: "d1", destination: { slug: "nepal", name: "Nepal" }, activityId: "a1", activity: { slug: "trekking", name: "Trekking" }, details: null, route: null, groupPrices: [], tripMaps: [],
  departures: [departure("2099-04-10"), departure("2099-05-10")],
};

async function open(page: Page, path: string, permissions = ["read:booking", "update:booking", "create:payment", "read:package", "update:package"]) {
  await mockApi(page, { permissions });
  await page.route(/\/api\/packages\/admin\/p1/, (route) => route.fulfill(api(trek)));
  // Filters like the real API.
  await page.route(/\/api\/bookings/, (route) => {
    const { pathname, searchParams } = new URL(route.request().url());
    const one = bookings.find(({ id }) => pathname.endsWith(`/${id}`));
    if (one) return route.fulfill(api(one));
    const [date, packageId, startDate, status] = ["date", "packageId", "startDate", "status"].map((name) => searchParams.get(name));
    return route.fulfill(api(listOf(bookings.filter((item) =>
      (!date || item.isGroupDate === (date === "group")) && (!packageId || item.packageId === packageId) && (!startDate || item.startDate === startDate) && (!status || item.status === status)))));
  });
  await page.goto(path);
}
const people = (page: Page) => page.locator("tbody").getByRole("link");

test("group departures and private trips have lists of their own", async ({ page }) => {
  await open(page, "/bookings");
  await expect(people(page)).toHaveText(["Group Person", "Later Person", "Other Person"]);
  await expect(page.getByRole("button", { name: "Group departures 2 new" })).toBeVisible();
  await page.getByRole("button", { name: "Private trips 1 new" }).click();
  await expect(people(page)).toHaveText(["Private Person"]);
  await expect(page).toHaveURL(/\/bookings\?date=own$/);
  await page.getByRole("button", { name: "All", exact: true }).click();
  await expect(people(page)).toHaveCount(4);
  await expect(page.getByText("2 travellers · Private trip")).toHaveCount(1);
});

test("a package shows its own bookings, by departure, and a booking leads back to them", async ({ page }) => {
  await open(page, "/packages/p1");
  await page.getByRole("button", { name: "Bookings 2 new" }).click();
  await expect(people(page)).toHaveText(["Group Person", "Later Person"]);
  await expect(page.getByText("$1,000.00 still owed")).toBeVisible();
  await page.getByLabel("Departure", { exact: true }).selectOption("2099-05-10");
  await expect(people(page)).toHaveText(["Later Person"]);

  await people(page).click();
  await expect(page.getByRole("heading", { level: 1 })).toContainText("Later Person");
  await expect(page.getByText("Group departure", { exact: true })).toBeVisible();
  await expect(page.getByRole("button", { name: "+ Record a payment" })).toBeVisible();
  await page.goBack();
  await expect(people(page)).toHaveText(["Later Person"]);
  await people(page).click();
  await page.getByRole("button", { name: /back/i }).or(page.getByRole("link", { name: /back/i })).first().click();
  await expect(page).toHaveURL(/\/packages\/p1\?tab=bookings&startDate=2099-05-10$/);

  await page.getByRole("button", { name: "Private trips 1 new" }).click();
  await expect(people(page)).toHaveText(["Private Person"]);
  await expect(page.getByLabel("Departure", { exact: true })).toHaveCount(0);
});

test("opening a departure's bookings keeps unsaved work", async ({ page }) => {
  await open(page, "/packages/p1");
  await page.getByLabel("Days").first().fill("8");
  await page.getByRole("button", { name: "Prices & dates" }).click();
  await page.getByRole("button", { name: "Departures", exact: true }).click();
  await page.getByRole("link", { name: "Bookings for 10 Apr 2099" }).click();
  await expect(people(page)).toHaveText(["Group Person"]);
  await page.getByRole("button", { name: "Basics (not saved yet)" }).click();
  await expect(page.getByLabel("Days").first()).toHaveValue("8");
});

test("the tab needs permission to see bookings", async ({ page }) => {
  await open(page, "/packages/p1?tab=bookings", ["read:package", "update:package"]);
  await expect(page.getByLabel("Days").first()).toBeVisible();
  await expect(page.getByRole("button", { name: /^Bookings/ })).toHaveCount(0);
});

for (const width of [360, 1440]) {
  test(`the bookings of a package fit at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await open(page, "/packages/p1?tab=bookings");
    await expect(people(page)).toHaveCount(2);
    expect(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)).toBeLessThanOrEqual(0);
    if (process.env.SHOTS) await page.screenshot({ path: `${process.env.SHOTS}/pb-${width}.png` });
  });
}
