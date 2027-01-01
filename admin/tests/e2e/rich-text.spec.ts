import { expect, test, type Page } from "@playwright/test";
import { api, mockApi } from "./mock-api";

const details = {
  headline: "", overview: "First & foremost\nnext line\n\nSecond", highlights: [], maxAltitude: null, grade: "", startsAndEnds: "", groupSize: "", itineraryIntro: "",
  itinerary: [{ title: "Drive", description: "", accommodation: "", meals: "", maxAltitude: null }, { title: "Trek", description: "<p>Up</p>", accommodation: "", meals: "", maxAltitude: null }],
  included: [], excluded: [], departuresIntro: "", information: [],
};

async function openDetails(page: Page, tab = "Overview", saveAs = "Save Overview") {
  await mockApi(page, { permissions: ["read:package", "update:package", "read:destination", "read:activity"] });
  const item = {
    id: "p1", slug: "langtang", name: "Langtang Trek", imageUrl: null, price: 690, durationDays: 7, seasons: ["APR_MAY"], isFeatured: false, sortOrder: 0, isActive: true,
    destinationId: "d1", destination: { slug: "nepal", name: "Nepal" }, activityId: "a1", activity: { slug: "trekking", name: "Trekking" }, details, route: null, departures: [], groupPrices: [], tripMaps: [],
  };
  const saves: (typeof details)[] = [];
  await page.route(/\/api\/packages\/(admin\/)?p1/, (route) => {
    if (route.request().method() === "PATCH") saves.push(route.request().postDataJSON());
    return route.fulfill(api(item));
  });
  await page.goto("/packages/p1");
  if (tab === "What’s included") await page.getByRole("button", { name: "Included & add-ons" }).click();
  await page.getByRole("button", { name: tab, exact: true }).click();
  return { saves, overview: page.getByRole("textbox", { name: "Overview" }), save: () => page.getByRole("button", { name: saveAs }).click() };
}

test("older plain text opens as paragraphs, and only counts as changed once it is", async ({ page }) => {
  const { overview, saves, save } = await openDetails(page);
  await expect(overview.locator("p")).toHaveText(["First & foremostnext line", "Second"]);
  await expect(page.getByText("You have unsaved changes")).toHaveCount(0);
  await overview.press("ControlOrMeta+End");
  await overview.pressSequentially(" part");
  await save();
  await expect.poll(() => saves.length).toBe(1);
  expect(saves[0]!.overview).toBe("<p>First &amp; foremost<br>next line</p><p>Second part</p>");
});

test("formats text, and adding a link doesn't save the page", async ({ page }) => {
  const { overview, saves, save } = await openDetails(page);
  const field = page.locator("div").filter({ has: page.getByRole("toolbar") }).filter({ has: overview }).last();
  await overview.fill("Kyanjin");
  await overview.press("ControlOrMeta+a");
  await field.getByRole("button", { name: "Bold" }).click();
  await field.getByRole("button", { name: "Bullet list" }).click();
  await field.getByRole("button", { name: "Insert link" }).click();
  await page.getByLabel("URL").fill("example.com");
  await page.getByRole("button", { name: "Insert", exact: true }).click();
  await expect(overview.locator("a")).toHaveAttribute("href", "https://example.com");
  await page.waitForTimeout(300);
  expect(saves).toHaveLength(0);
  await save();
  await expect.poll(() => saves.length).toBe(1);
  expect(saves[0]!.overview).toMatch(/^<ul><li><p><a [^>]*href="https:\/\/example\.com"[^>]*><strong>Kyanjin<\/strong><\/a><\/p><\/li><\/ul>$/);
});

test("a text that is emptied is saved as empty, and one that is too long is refused", async ({ page }) => {
  const { overview, saves, save } = await openDetails(page);
  await overview.fill("");
  await save();
  await expect.poll(() => saves.length).toBe(1);
  expect(saves[0]!.overview).toBe("");
  await overview.fill("a".repeat(5001));
  await save();
  await expect(page.getByText("Keep this under 5,000 characters")).toBeVisible();
  expect(saves).toHaveLength(1);
});

test("each day keeps its own text when days change places", async ({ page }) => {
  const { saves, save } = await openDetails(page, "Itinerary", "Save Itinerary");
  await page.getByRole("button", { name: "Open all" }).click();
  const texts = page.getByRole("textbox", { name: "Description" });
  await texts.first().fill("By jeep");
  await page.getByRole("button", { name: "Move down" }).first().click();
  await expect(texts).toHaveText(["Up", "By jeep"]);
  await save();
  await expect.poll(() => saves.length).toBe(1);
  expect(saves[0]!.itinerary.map(({ title, description }) => [title, description])).toEqual([["Trek", "<p>Up</p>"], ["Drive", "<p>By jeep</p>"]]);
});

test("pasting from Word keeps the text and drops its styling", async ({ page }) => {
  const { overview, saves, save } = await openDetails(page);
  await overview.fill("");
  await overview.evaluate((element) => {
    const data = new DataTransfer();
    data.setData("text/html", '<h1 style="font-family:Calibri;color:red">Title</h1><p class="MsoNormal"><span style="font-size:22pt"><b>Bold</b> text</span></p><img src="https://x.test/a.png">');
    element.dispatchEvent(new ClipboardEvent("paste", { clipboardData: data, bubbles: true, cancelable: true }));
  });
  await save();
  await expect.poll(() => saves.length).toBe(1);
  expect(saves[0]!.overview).toBe("<p>Title</p><p><strong>Bold</strong> text</p>");
});

test("lists are written point by point, or pasted whole", async ({ page }) => {
  const { saves, save } = await openDetails(page, "What’s included", "Save What’s Included");
  const included = page.getByRole("textbox", { name: "Included", exact: true });
  const points = included.locator("li");
  await included.click();
  await page.keyboard.type("Food & lodging");
  await page.keyboard.press("Enter");
  await page.keyboard.press("ControlOrMeta+b");
  await page.keyboard.type("All");
  await page.keyboard.press("ControlOrMeta+b");
  await page.keyboard.type(" permits");
  await expect(points).toHaveText(["Food & lodging", "All permits"]);

  // Tab doesn't nest, Enter doesn't leave the list, and Backspace joins two points.
  await page.keyboard.press("Enter");
  await page.keyboard.press("Enter");
  await expect(points).toHaveCount(3);
  await page.keyboard.press("Backspace");
  await expect(points).toHaveText(["Food & lodging", "All permits"]);

  const excluded = page.getByRole("textbox", { name: "Not included" });
  await excluded.click();
  await excluded.evaluate((element) => {
    const data = new DataTransfer();
    data.setData("text/plain", "• Visa\n\n- Travel insurance\r\n3. Tips\n4,000 m gear");
    element.dispatchEvent(new ClipboardEvent("paste", { clipboardData: data, bubbles: true, cancelable: true }));
  });
  await expect(excluded.locator("li")).toHaveText(["Visa", "Travel insurance", "Tips", "4,000 m gear"]);
  await save();
  await expect.poll(() => saves.length).toBe(1);
  expect(saves[0]).toEqual({ included: ["Food & lodging", "<strong>All</strong> permits"], excluded: ["Visa", "Travel insurance", "Tips", "4,000 m gear"] });
});

test("an emptied list is saved as empty", async ({ page }) => {
  const { saves, save } = await openDetails(page, "What’s included", "Save What’s Included");
  const included = page.getByRole("textbox", { name: "Included", exact: true });
  await included.click();
  await page.keyboard.type("Guide");
  await page.keyboard.press("Enter");
  await page.keyboard.type("Porter");
  await page.keyboard.press("ControlOrMeta+a");
  await page.keyboard.press("Delete");
  await page.keyboard.press("Backspace");
  await expect(page.getByText("You have unsaved changes")).toHaveCount(0);
  await page.keyboard.type("Jeep");
  await save();
  await expect.poll(() => saves.length).toBe(1);
  expect(saves[0]).toEqual({ included: ["Jeep"], excluded: [] });
});
