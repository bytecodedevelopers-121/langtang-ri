import { expect, test, type Page } from "@playwright/test";
import { api, listOf, mockApi } from "./mock-api";

const day = (title: string) => ({ title, description: "<p>Walk</p>", accommodation: "", meals: "", maxAltitude: null });
const stop = (name: string) => ({
  name, altitude: 1400, day: 1, x: 10, y: 10, label: "above", stay: { name: "", walk: "", description: "", amenities: [], highlights: [], photos: [] },
});
const item = {
  id: "p1", slug: "langtang", name: "Langtang Trek", imageUrl: null, price: 690, durationDays: 7, seasons: ["APR_MAY"], isFeatured: false, mapLocation: null, sortOrder: 0, isActive: true,
  destinationId: "d1", destination: { slug: "nepal", name: "Nepal" }, activityId: "a1", activity: { slug: "trekking", name: "Trekking" },
  details: {
    headline: "", overview: "", highlights: [], maxAltitude: null, grade: "", startsAndEnds: "", groupSize: "", itineraryIntro: "", itinerary: ["One", "Two", "Three", "Four", "Five", "Six"].map(day),
    included: [], excluded: [], departuresIntro: "", information: [],
  },
  route: { returnsToStart: false, stops: ["A", "B", "C", "D"].map(stop) },
  departures: [], groupPrices: [], tripMaps: [],
};

/** `refuse` is what the server answers to a save. */
async function openTab(page: Page, tab: string, refuse?: object) {
  const saves: unknown[] = [];
  await mockApi(page, { permissions: ["read:package", "update:package", "read:destination", "read:activity"] });
  await page.route(/\/api\/(destinations|activities)/, (route) => route.fulfill(api(listOf([]))));
  await page.route(/\/api\/packages\/(admin\/)?p1/, (route) => {
    if (route.request().method() === "GET") return route.fulfill(api(item));
    saves.push(route.request().postDataJSON());
    return route.fulfill(refuse ? { ...api(null, 400), body: JSON.stringify({ status: "error", statusCode: 400, data: null, ...refuse }) } : api(item));
  });
  await page.goto(`/packages/p1?tab=${tab}`);
  await expect(page.getByRole("heading", { name: "Langtang Trek" })).toBeVisible();
  return { saves, toast: page.getByRole("status").filter({ hasText: "Not saved" }) };
}

test("a text that is too long is shown, however far down it is", async ({ page }) => {
  const { saves, toast } = await openTab(page, "itinerary");
  await page.locator("summary").filter({ hasText: "Five" }).click();
  const text = page.getByRole("textbox", { name: "Description" });
  await text.fill("word ".repeat(700));
  // Folded away again, so it has to be opened to show the problem.
  await page.locator("summary").filter({ hasText: "Five" }).click();
  await expect(text).toBeHidden();
  await page.getByRole("button", { name: "Save Itinerary" }).click();
  await expect(toast).toBeInViewport();
  await expect(page.getByText("Keep this under 3,000 characters")).toBeInViewport();
  await expect(text).toBeFocused();
  expect(saves).toHaveLength(0);
});

test("a problem in a closed part of the form opens it", async ({ page }) => {
  const { toast } = await openTab(page, "route");
  await page.getByRole("button", { name: "Open all" }).click();
  const summary = page.getByText("Where travellers stay").nth(3);
  const amenities = page.locator("#stop-3-amenities");
  await summary.click();
  await amenities.fill(Array(12).fill("Wi-Fi").join("\n"));
  // The second time, the message was already there when it was closed.
  for (let i = 0; i < 2; i++) {
    await summary.click();
    await expect(amenities).toBeHidden();
    await page.getByRole("button", { name: "Save Route Map" }).click();
    await expect(toast).toBeInViewport();
    await expect(amenities).toBeFocused();
    await expect(page.getByText("Use at most 10 lines")).toBeInViewport();
  }
});

test("limits are explained in plain words", async ({ page }) => {
  await openTab(page, "basics");
  await page.getByLabel("Price per person").first().fill("99999999");
  await page.getByRole("button", { name: "Save Changes" }).click();
  await expect(page.getByText("Must be 1,000,000 or less")).toBeInViewport();
});

test("what the server refuses is named, and stays in view", async ({ page }) => {
  const { saves, toast } = await openTab(page, "itinerary", { message: "Validation failed", errors: [{ field: "itinerary.2.title", message: "Too long" }] });
  await page.getByRole("textbox", { name: "Introduction" }).fill("Seven days");
  await page.getByRole("button", { name: "Save Itinerary" }).click();
  await expect(toast).toBeInViewport();
  await expect(toast).toContainText("Itinerary 3, title: Too long");
  expect(saves).toHaveLength(1);
  await expect(page.getByText("You have unsaved changes")).toBeVisible();
});

test("removing a day asks first", async ({ page }) => {
  const { saves } = await openTab(page, "itinerary");
  const titles = page.locator("[id^=itinerary-][id$=-title]");
  await page.getByLabel("Remove row").nth(1).click();
  await expect(page.getByRole("dialog")).toContainText("Day 2 goes");
  await page.getByRole("button", { name: "Cancel" }).click();
  await expect(titles).toHaveCount(6);
  await page.getByLabel("Remove row").nth(1).click();
  await page.getByRole("button", { name: "Remove", exact: true }).click();
  await expect(titles).toHaveCount(5);
  await expect(titles.nth(1)).toHaveValue("Three");
  expect(saves).toHaveLength(0);
});

test("group prices follow on from each other, and a dearer larger group is pointed out", async ({ page }) => {
  const { saves, toast } = await openTab(page, "prices");
  const add = page.getByRole("button", { name: "+ Add Group Size" });
  await add.click();
  await page.locator("#group-0-max").fill("3");
  await add.click();
  await expect(page.locator("#group-1-min")).toHaveValue("4");
  await page.locator("#group-1-min").fill("6");
  await page.locator("#group-1-max").fill("8");
  await page.locator("#group-1-price").fill("700");
  await page.locator("#group-1-offer").fill("710");
  await expect(page.getByText("Each person pays more here")).toBeVisible();
  await page.getByRole("button", { name: "Save Group Prices" }).click();
  await expect(toast).toBeInViewport();
  await expect(page.getByText("Must be 4, to follow the row above")).toBeVisible();
  await expect(page.getByText("Must be less than the price")).toBeVisible();
  expect(saves).toHaveLength(0);

  await page.locator("#group-1-min").fill("4");
  await page.locator("#group-1-offer").fill("600");
  await expect(page.getByText("Each person pays more here")).toHaveCount(0);
  await page.getByRole("button", { name: "Save Group Prices" }).click();
  await expect(page.getByText("Group prices saved.")).toBeVisible();
  expect(saves).toEqual([{ groupPrices: [{ minPeople: 1, maxPeople: 3, price: 690, offerPrice: null }, { minPeople: 4, maxPeople: 8, price: 700, offerPrice: 600 }] }]);
});

test("a trip map needs a title and a picture", async ({ page }) => {
  const { saves, toast } = await openTab(page, "maps");
  await page.getByRole("button", { name: "+ Add Map" }).click();
  await page.getByRole("button", { name: "Save Trip Maps" }).click();
  await expect(toast).toBeInViewport();
  await expect(page.getByText("Title is required")).toBeVisible();
  await expect(page.getByText("Choose a picture")).toBeVisible();
  expect(saves).toHaveLength(0);
});
