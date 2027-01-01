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
  extras: [{ id: "porter", name: "Private porter", description: "Up to 20 kg", price: 180, chargeBy: "FLAT", peoplePerRoom: 2, maxQuantity: null }],
};

async function open(page: Page, tab: string, details: object = {}, packages: object[] = []) {
  const saves: Record<string, never>[] = [];
  await mockApi(page, { permissions: ["read:package", "update:package", "read:destination", "read:activity", "read:booking"] });
  await page.route(/\/api\/(destinations|activities)/, (route) => route.fulfill(api(listOf([]))));
  await page.route(/\/api\/packages\/admin\/all/, (route) => route.fulfill(api(listOf(packages))));
  await page.route(/\/api\/packages\/(admin\/)?p1/, (route) => {
    if (route.request().method() !== "GET") saves.push(route.request().postDataJSON());
    return route.fulfill(api({ ...item, details: { ...item.details, ...details } }));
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

test("departures show their places, and every change is saved at once", async ({ page }) => {
  const { saves } = await open(page, "departures");
  const rows = page.getByRole("row");
  await expect(rows).toHaveCount(4);
  await expect(rows.nth(1)).toContainText("4 of 12 booked");
  await expect(rows.nth(1)).toContainText("From $640.00");
  await expect(rows.nth(1)).toContainText("Open");
  await expect(rows.nth(2)).toContainText("Almost full");
  await expect(rows.nth(2)).toContainText("2 of them waiting for an answer");
  await expect(rows.nth(3)).toContainText("Full");
  await expect(page.getByRole("link", { name: "Bookings for 10 Apr 2099" })).toHaveAttribute("href", "/packages/p1?tab=bookings&startDate=2099-04-10");
  await page.getByRole("button", { name: /^Completed/ }).click();
  await expect(rows.nth(1)).toContainText("01 May 2020");
  await page.getByRole("button", { name: /^All/ }).click();

  await page.getByRole("button", { name: "Remove 10 Apr 2099" }).click();
  await expect(page.getByRole("dialog")).toContainText("4 travellers have booked this date");
  await page.getByRole("button", { name: "Cancel" }).click();
  await page.getByRole("button", { name: "Edit 10 Jun 2099" }).click();
  await page.getByLabel("Places left").fill("3");
  expect(saves).toHaveLength(0);
  await page.getByRole("button", { name: "Done" }).click();
  await expect.poll(() => saves.length).toBe(1);

  await page.getByRole("button", { name: "Add departure" }).click();
  const dialog = page.getByRole("dialog");
  await dialog.getByLabel("Start date").fill("2099-05-03");
  await dialog.getByLabel("Add more dates like this one").check();
  await dialog.getByRole("button", { name: "Add 4 departures" }).click();
  await expect(dialog.getByText("10 May 2099 is already in the list")).toBeVisible();
  await dialog.getByLabel("Days between them").fill("10");
  await dialog.getByLabel("How many more").fill("2");
  await dialog.getByRole("button", { name: "Add 3 departures" }).click();
  await expect.poll(() => saves.length).toBe(2);
  const sent = (index: number) => (saves[index]!.departures as { startDate: string; spotsLeft: number }[]).map(({ startDate, spotsLeft }) => `${startDate} ${spotsLeft}`);
  expect(sent(0)).toEqual(["2020-05-01 5", "2099-04-10 8", "2099-05-10 1", "2099-06-10 3"]);
  expect(sent(1)).toEqual([...sent(0), "2099-05-03 10", "2099-05-13 10", "2099-05-23 10"]);
  await expect(page.getByText("All changes saved")).toBeVisible();

  await page.getByRole("button", { name: "Remove 03 May 2099" }).click();
  await page.getByRole("dialog").getByRole("button", { name: "Remove" }).click();
  await expect.poll(() => saves.length).toBe(3);
  expect(sent(2)).toEqual([...sent(0), "2099-05-13 10", "2099-05-23 10"]);
});

test("a departure that could not be saved stays in the list as unsaved", async ({ page }) => {
  await open(page, "departures");
  await page.route(/\/api\/packages\/p1\/departures/, (route) => route.fulfill({ status: 500, json: { success: false, message: "Server error" } }));
  await page.getByRole("button", { name: "Add departure" }).click();
  await page.getByLabel("Start date").fill("2099-07-01");
  await page.getByRole("dialog").getByRole("button", { name: "Add departure" }).click();
  await expect(page.getByText("You have unsaved changes")).toBeVisible();
  await expect(page.getByRole("row").filter({ hasText: "01 Jul 2099" })).toBeVisible();
});

test("questions are written in groups, and an unfinished one is opened", async ({ page }) => {
  const { saves, save } = await open(page, "faqs");
  await page.getByRole("button", { name: "+ Add Group" }).click();
  await page.locator("#faqs-0-title").fill("Booking");
  const question = page.locator("#faqs-0-0-question");
  const answer = page.getByRole("textbox", { name: "Answer" });
  // The question starts folded. Saving opens it, because it is empty.
  await save("Save FAQs");
  await expect(question).toBeVisible();
  await expect(page.getByText("Question is required")).toBeVisible();
  await question.fill("When should I book?");
  await answer.fill("Two months ahead.");
  // Both levels are folded, and the mistake is inside the inner one.
  await page.getByRole("button", { name: "+ Add Question" }).click();
  await page.locator("#faqs-0-1-question").fill("Can I cancel?");
  await page.locator("summary", { hasText: "Can I cancel?" }).click();
  await page.locator("summary", { hasText: "Booking" }).click();
  await expect(page.locator("#faqs-0-title")).toBeHidden();
  await save("Save FAQs");
  await expect(page.locator("#faqs-0-1-question")).toBeVisible();
  await expect(page.getByText("Answer is required")).toBeVisible();
  expect(saves).toEqual([]);

  await answer.last().fill("Yes.");
  await page.locator("[data-row] [data-row]").nth(1).getByRole("button", { name: "Move up" }).click();
  await save("Save FAQs");
  await expect.poll(() => saves.length).toBe(1);
  expect(saves[0]).toEqual({ faqs: [{ title: "Booking", items: [{ question: "Can I cancel?", answer: "<p>Yes.</p>" }, { question: "When should I book?", answer: "<p>Two months ahead.</p>" }] }] });
});

test("the packing list is written by category, and none stays empty", async ({ page }) => {
  const { saves, save } = await open(page, "packing");
  await page.getByRole("textbox", { name: "Introduction" }).fill("Pack light.");
  await page.getByRole("button", { name: "+ Add Category" }).click();
  await page.locator("#packing-0-title").fill("Footwear");
  await save("Save Packing List");
  await expect(page.getByText("Add an item, or remove this category")).toBeVisible();
  expect(saves).toEqual([]);

  const items = page.getByRole("textbox", { name: "Items" });
  await items.click();
  await items.pressSequentially("Boots");
  await items.press("Enter");
  await items.pressSequentially("Sandals");
  await save("Save Packing List");
  await expect.poll(() => saves.length).toBe(1);
  expect(saves[0]).toEqual({ packing: { intro: "<p>Pack light.</p>", categories: [{ title: "Footwear", items: ["Boots", "Sandals"] }] } });
});

test("longer topics keep their tables, and only open ones load an editor", async ({ page }) => {
  const table = "<h3>Spring</h3><table><tbody><tr><th><p>Season</p></th></tr><tr><td><p>10°C</p></td></tr></tbody></table>";
  const { saves, save } = await open(page, "know", { knowBefore: [{ title: "Best Time", text: table }, { title: "Safety", text: "<p>Walk slowly.</p>" }] });
  const editors = page.locator("[contenteditable=true]:visible");
  await expect(page.locator("[data-row]:visible")).toHaveCount(2);
  await expect(editors).toHaveCount(0);
  await page.locator("summary", { hasText: "Best Time" }).click();
  await expect(editors.locator("table")).toContainText("10°C");
  // Looking at a topic doesn't change it.
  await expect(page.getByText("You have unsaved changes")).toHaveCount(0);
  await page.locator("summary", { hasText: "Best Time" }).click();

  await page.getByRole("button", { name: "+ Add Topic" }).click();
  await page.locator("#know-2-title").fill("Permits");
  await page.locator("summary", { hasText: "Permits" }).click();
  await save("Save Know Before You Go");
  await expect(page.getByText("Text is required")).toBeVisible();
  expect(saves).toEqual([]);
  await editors.fill("We arrange them.");
  await page.locator("[data-row]:visible").nth(2).getByRole("button", { name: "Move up" }).click();
  await save("Save Know Before You Go");
  await expect.poll(() => saves.length).toBe(1);
  expect(saves[0]).toEqual({ knowBefore: [{ title: "Best Time", text: table }, { title: "Permits", text: "<p>We arrange them.</p>" }, { title: "Safety", text: "<p>Walk slowly.</p>" }] });
});

test("a day has its distance and time, and the overview more facts", async ({ page }) => {
  const { saves, save } = await open(page, "itinerary");
  await expect(page.locator("[data-row]:visible")).toHaveCount(3);
  // These days were saved before there was a distance.
  await expect(page.getByText("You have unsaved changes")).toHaveCount(0);
  await page.locator("[data-row]:visible").nth(1).locator("summary").click();
  await page.locator("#itinerary-1-distance").fill("7–9 km");
  await page.locator("#itinerary-1-sleepAltitude").fill("2380");
  await save("Save Itinerary");
  await expect.poll(() => saves.length).toBe(1);
  expect((saves[0]!.itinerary as object[])[1]).toMatchObject({ title: "Walk", distance: "7–9 km", sleepAltitude: 2380 });

  await page.getByRole("button", { name: "Overview", exact: true }).click();
  await page.locator("#facts-guide").fill("Licensed guide");
  await save("Save Overview");
  await expect.poll(() => saves.length).toBe(2);
  expect(saves[1]).toMatchObject({ facts: { accommodation: "", meals: "", transport: "", guide: "Licensed guide", permits: "", language: "" }, moreFacts: [] });

  // Facts with a name of their own.
  await page.getByRole("button", { name: "+ Add Fact" }).click();
  await page.locator("#more-facts-0-label").fill("Wi-Fi");
  await save("Save Overview");
  await expect(page.getByText("Enter a value")).toBeVisible();
  expect(saves).toHaveLength(2);
  await page.locator("#more-facts-0-value").fill("In most lodges");
  await page.getByRole("button", { name: "+ Add Fact" }).click();
  await page.locator("#more-facts-1-label").fill("Walking per day");
  await page.locator("#more-facts-1-value").fill("5–6 hours");
  if (process.env.SHOTS) await page.screenshot({ path: `${process.env.SHOTS}/more-facts.png` });
  await save("Save Overview");
  await expect.poll(() => saves.length).toBe(3);
  expect(saves[2]).toMatchObject({ moreFacts: [{ label: "Wi-Fi", value: "In most lodges" }, { label: "Walking per day", value: "5–6 hours" }] });
});

test("add-on trips are chosen from the other packages", async ({ page }) => {
  const others = [{ ...item, id: "p2", name: "Chitwan Safari" }, { ...item, id: "p3", name: "Lumbini Tour", isActive: false }];
  const { saves, save } = await open(page, "addons", { addOns: { intro: "", packageIds: ["p3", "deleted"], descriptions: { p3: "Where the Buddha was born" } } }, [item, ...others]);
  await expect(page.getByRole("button", { name: "Remove Lumbini Tour (draft)" })).toBeVisible();
  const list = page.getByRole("combobox").filter({ hasText: "Add a trip…" });
  await expect(list.getByRole("option")).toHaveText(["Add a trip…", "Chitwan Safari"]);
  await expect(page.getByLabel("Lumbini Tour (draft)", { exact: true })).toHaveValue("Where the Buddha was born");
  await expect(page.getByText("You have unsaved changes")).toHaveCount(0);
  await list.selectOption("Chitwan Safari");
  await expect(page.getByLabel("Chitwan Safari", { exact: true })).toHaveValue("");
  await save("Save Add-On Trips");
  await expect.poll(() => saves.length).toBe(1);
  expect(saves[0]).toEqual({ addOns: { intro: "", packageIds: ["p3", "p2"], descriptions: { p3: "Where the Buddha was born" } } });
  await page.getByLabel("Chitwan Safari", { exact: true }).fill("Rhinos by jeep");
  await page.getByRole("button", { name: "Remove Lumbini Tour (draft)" }).click();
  await save("Save Add-On Trips");
  await expect.poll(() => saves.length).toBe(2);
  expect(saves[1]).toEqual({ addOns: { intro: "", packageIds: ["p2"], descriptions: { p2: "Rhinos by jeep" } } });
});

test("paid add-ons belong to the package, and are charged per traveller, per room or once", async ({ page }) => {
  const { saves, save } = await open(page, "extras");
  const rows = page.locator("[data-row]:visible");
  await expect(rows).toHaveText(/Private porter.*\$180\.00/);
  await page.getByRole("button", { name: "+ Add Add-on" }).click();
  await page.locator("#extra-1-name").fill("private PORTER");
  await page.locator("#extra-1-price").fill("60.5");
  await expect(page.locator("#extra-1-people")).toHaveCount(0);
  await page.locator("#extra-1-charge").selectOption("For each room");
  // A mistake in a box that goes away again is forgotten.
  await page.locator("#extra-1-people").fill("0");
  await page.locator("#extra-1-charge").selectOption("Once per booking");
  await page.locator("#extra-1-charge").selectOption("For each room");
  await expect(page.locator("#extra-1-people")).toHaveValue("2");
  await page.locator("#extra-1-people").fill("3");
  await page.locator("#extra-1-max").fill("4");
  await save("Save Paid Add-Ons");
  await expect(page.getByText("This add-on is already in the list")).toBeVisible();
  expect(saves).toHaveLength(0);
  await page.locator("#extra-1-name").fill("Extra night");
  await expect(rows.nth(1)).toContainText("$60.50 / room");
  if (process.env.SHOTS) await page.screenshot({ path: `${process.env.SHOTS}/extras-admin.png` });
  await save("Save Paid Add-Ons");
  await expect.poll(() => saves.length).toBe(1);
  expect(saves[0]).toEqual({
    extras: [item.extras[0], { id: expect.any(String), name: "Extra night", description: "", price: 60.5, chargeBy: "ROOM", peoplePerRoom: 3, maxQuantity: 4 }],
  });
});
