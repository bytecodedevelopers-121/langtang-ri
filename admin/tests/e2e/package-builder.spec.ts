import { expect, test, type Page } from "@playwright/test";
import { api, listOf, mockApi } from "./mock-api";

const day = (title: string) => ({ title, description: "", accommodation: "", meals: "", maxAltitude: null });
const stop = (name: string, dayNumber: number, altitude: number, x: number) => ({
  name, altitude, day: dayNumber, x, y: 50, label: "above", stay: { name: "", walk: "6 hrs", description: "", amenities: [], highlights: [], photos: [] },
});
const departure = (id: string, startDate: string, spotsLeft: number, booked = 0, waiting = 0) => ({ id, startDate, price: null, spotsLeft, booked, waiting });
const item = {
  id: "p1", slug: "langtang", name: "Langtang Trek", imageUrl: null, price: 700, durationDays: 3, seasons: ["APR_MAY"], isFeatured: false, mapLocation: null, sortOrder: 0, isActive: true,
  destinationId: "d1", destination: { slug: "nepal", name: "Nepal" }, activityId: "a1", activity: { slug: "trekking", name: "Trekking" },
  details: {
    headline: "", overview: "", highlights: [], maxAltitude: null, grade: "", startsAndEnds: "", groupSize: "", itineraryIntro: "", itinerary: ["Arrive", "Walk", "Leave"].map(day),
    included: [], excluded: [], departuresIntro: "", information: [],
  },
  route: { returnsToStart: false, stops: [stop("Syabrubesi", 1, 1460, 20), stop("Lama Hotel", 2, 2380, 60)] },
  departures: [departure("1", "2020-05-01", 5), departure("2", "2099-04-10", 8, 4), departure("3", "2099-05-10", 1, 11, 2), departure("4", "2099-06-10", 0, 12)],
  groupPrices: [{ minPeople: 1, maxPeople: 4, price: 640, offerPrice: null }], tripMaps: [],
};

async function open(page: Page, tab: string) {
  const saves: Record<string, never>[] = [];
  await mockApi(page, { permissions: ["read:package", "update:package", "read:destination", "read:activity", "read:booking"] });
  await page.route(/\/api\/(destinations|activities)/, (route) => route.fulfill(api(listOf([]))));
  await page.route(/\/api\/packages\/(admin\/)?p1/, (route) => {
    if (route.request().method() !== "GET") saves.push(route.request().postDataJSON());
    return route.fulfill(api(item));
  });
  await page.goto(`/packages/p1?tab=${tab}`);
  return { saves, save: (name: string) => page.getByRole("button", { name }).click() };
}

const titles = (days: { title: string }[]) => days.map(({ title }) => title);

test("days are dragged, copied, and show where they go", async ({ page }) => {
  // Tall enough that nothing scrolls during the drag.
  await page.setViewportSize({ width: 1280, height: 2400 });
  const { saves, save } = await open(page, "itinerary");
  const rows = page.locator("[data-row]:visible");
  await rows.nth(1).locator("summary").click();
  await expect(rows.nth(1)).toContainText("Syabrubesi");
  await expect(rows.nth(1)).toContainText("Up 920m");
  await rows.nth(1).getByRole("button", { name: "Duplicate row" }).click();
  await expect(rows).toHaveCount(4);
  await page.locator("#itinerary-2-title").fill("Rest");
  // The open days stay open when another one moves past them.
  await rows.nth(0).getByTitle("Drag to move").dragTo(rows.nth(3));
  await expect(rows.nth(3)).toContainText("Arrive");
  await expect(page.locator("#itinerary-0-title")).toBeVisible();
  await expect(page.locator("#itinerary-3-title")).toBeHidden();
  await save("Save Itinerary");
  await expect.poll(() => saves.length).toBe(1);
  expect(titles(saves[0]!.itinerary)).toEqual(["Walk", "Rest", "Leave", "Arrive"]);
});

test("a stop is dragged on the map, and opens in the list", async ({ page }) => {
  const { saves, save } = await open(page, "route");
  const marker = page.getByRole("button", { name: "Stop 2: Lama Hotel" });
  await marker.click();
  await expect(page.locator("#stop-1-name")).toBeVisible();
  await expect(page.getByText("You have unsaved changes")).toHaveCount(0);
  const map = (await page.getByTestId("route-map").boundingBox())!;
  await marker.hover();
  await page.mouse.down();
  await page.mouse.move(map.x + map.width * 0.8, map.y + map.height * 0.25, { steps: 5 });
  await page.mouse.up();
  await save("Save Route Map");
  await expect.poll(() => saves.length).toBe(1);
  const [first, second] = saves[0]!.stops as { x: number; y: number }[];
  expect([first!.x, first!.y]).toEqual([20, 50]);
  expect(second!.x).toBeCloseTo(80, 0);
  expect(second!.y).toBeCloseTo(25, 0);
});

test("departures show their places, and several are added at once", async ({ page }) => {
  const { saves, save } = await open(page, "departures");
  const rows = page.getByRole("row");
  await expect(rows).toHaveCount(4);
  await expect(rows.nth(1)).toContainText("4 of 12 booked");
  await expect(rows.nth(1)).toContainText("From $640.00");
  await expect(rows.nth(1)).toContainText("Open");
  await expect(rows.nth(2)).toContainText("Almost full");
  await expect(rows.nth(2)).toContainText("2 of them waiting for an answer");
  await expect(rows.nth(3)).toContainText("Full");
  await expect(page.getByRole("link", { name: "Bookings for 10 Apr 2099" })).toHaveAttribute("href", "/bookings?packageId=p1&startDate=2099-04-10&date=group");
  await page.getByRole("button", { name: /^Completed/ }).click();
  await expect(rows.nth(1)).toContainText("01 May 2020");
  await page.getByRole("button", { name: /^All/ }).click();

  await page.getByRole("button", { name: "Remove 10 Apr 2099" }).click();
  await expect(page.getByRole("dialog")).toContainText("4 travellers have booked this date");
  await page.getByRole("button", { name: "Cancel" }).click();
  await page.getByRole("button", { name: "Edit 10 Jun 2099" }).click();
  await page.getByLabel("Places left").fill("3");
  await page.getByRole("button", { name: "Done" }).click();

  await page.getByRole("button", { name: "Add departure" }).click();
  const dialog = page.getByRole("dialog");
  await dialog.getByLabel("Start date").fill("2099-05-03");
  await dialog.getByLabel("Add more dates like this one").check();
  await dialog.getByRole("button", { name: "Add 4 departures" }).click();
  await expect(dialog.getByText("10 May 2099 is already in the list")).toBeVisible();
  await dialog.getByLabel("Days between them").fill("10");
  await dialog.getByLabel("How many more").fill("2");
  await dialog.getByRole("button", { name: "Add 3 departures" }).click();
  expect(saves).toHaveLength(0);
  await save("Save Departures");
  await expect.poll(() => saves.length).toBe(1);
  expect((saves[0]!.departures as { startDate: string; spotsLeft: number }[]).map(({ startDate, spotsLeft }) => `${startDate} ${spotsLeft}`)).toEqual([
    "2020-05-01 5", "2099-04-10 8", "2099-05-10 1", "2099-06-10 3", "2099-05-03 10", "2099-05-13 10", "2099-05-23 10",
  ]);
});
