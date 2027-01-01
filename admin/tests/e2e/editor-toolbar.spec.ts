import { expect, test, type Page } from "@playwright/test";
import { api, mockApi } from "./mock-api";

const long = "<p>A long text about the villages along the way.</p>".repeat(40);
const topic = `<h2>Spring</h2><p>Plain words</p><h4>Nights</h4><table><tbody><tr><td><p>Cell</p></td></tr></tbody></table>${long}`;
const details = {
  headline: "", overview: long, highlights: [], maxAltitude: null, grade: "", startsAndEnds: "", groupSize: "", itineraryIntro: "", itinerary: [],
  included: [], excluded: [], departuresIntro: "", information: [], knowBefore: [{ title: "Best Time", text: topic }],
};
const item = {
  id: "p1", slug: "langtang", name: "Langtang Trek", imageUrl: null, price: 690, durationDays: 7, seasons: ["APR_MAY"], isFeatured: false, mapLocation: null, sortOrder: 0, isActive: true,
  destinationId: "d1", destination: { slug: "nepal", name: "Nepal" }, activityId: "a1", activity: { slug: "trekking", name: "Trekking" }, details, route: null, departures: [], groupPrices: [], tripMaps: [],
};

async function open(page: Page, tab: "overview" | "know") {
  await mockApi(page, { permissions: ["read:package", "update:package", "read:destination", "read:activity"] });
  await page.route(/\/api\/packages\/(admin\/)?p1/, (route) => route.fulfill(api(item)));
  await page.goto(`/packages/p1?tab=${tab}`);
  if (tab === "know") await page.locator("summary", { hasText: "Best Time" }).click();
  const text = page.locator(".rte-content:visible").first();
  await expect(text).toBeVisible();
  return { text, toolbar: page.getByRole("toolbar", { name: "Formatting" }).filter({ visible: true }).first() };
}

for (const tab of ["overview", "know"] as const) {
  for (const width of [390, 1440]) {
    test(`the toolbar of a long text stays under the navbar: ${tab} at ${width}px`, async ({ page }) => {
      await page.setViewportSize({ width, height: 800 });
      const { text, toolbar } = await open(page, tab);
      await text.evaluate((element) => (document.querySelector("main")!.scrollTop += element.getBoundingClientRect().top + 300));
      await expect.poll(async () => Math.round((await toolbar.boundingBox())!.y)).toBe(64);
      await expect(toolbar.getByRole("button", { name: "Bold" })).toBeInViewport();
      // It can be used there.
      await text.locator("p").nth(25).click();
      await toolbar.getByRole("button", { name: "Bold" }).click();
      await expect(toolbar.getByRole("button", { name: "Bold" })).toHaveAttribute("aria-pressed", "true");
    });
  }
}

test("the toolbar follows the cursor: headings by name, and tools for tables", async ({ page }) => {
  const { text, toolbar } = await open(page, "know");
  const format = toolbar.getByRole("button", { name: "Paragraph format" });
  for (const [words, name] of [["Spring", "Heading 2"], ["Plain words", "Paragraph"], ["Nights", "Heading 4"]] as const) {
    await text.getByText(words).click();
    await expect(format).toHaveText(name);
  }
  await expect(toolbar.getByRole("button", { name: "Add row below" })).toHaveCount(0);
  await text.getByText("Cell").click();
  await expect(toolbar.getByRole("button", { name: "Add row below" })).toBeVisible();

  await text.getByText("Plain words").click();
  await format.click();
  // Every choice can be clicked, also those over the save button.
  await toolbar.getByRole("button", { name: "Heading 6" }).click({ timeout: 3000 });
  await expect(text.locator("h6")).toHaveText("Plain words");
  await expect(format).toHaveText("Heading 6");
});
