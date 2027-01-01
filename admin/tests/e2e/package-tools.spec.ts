import { expect, test, type Page } from "@playwright/test";
import { api, mockApi } from "./mock-api";

const EVERYTHING = ["read:package", "update:package", "create:package", "read:destination", "read:activity"];
const details = {
  headline: "Close to Kathmandu", overview: "", highlights: [], maxAltitude: null, grade: "", startsAndEnds: "", groupSize: "", itineraryIntro: "", itinerary: [],
  included: [], excluded: [], departuresIntro: "", information: [],
};
const item = {
  id: "p1", slug: "langtang", name: "Langtang Trek", imageUrl: null, price: 690, durationDays: 7, seasons: ["APR_MAY"], isFeatured: false, mapLocation: null, sortOrder: 0, isActive: true,
  destinationId: "d1", destination: { slug: "nepal", name: "Nepal" }, activityId: "a1", activity: { slug: "trekking", name: "Trekking" }, details, route: null, departures: [], groupPrices: [], tripMaps: [],
};

async function openPackage(page: Page, permissions = EVERYTHING) {
  const names: string[] = [];
  let saved = item;
  let canSave = true;
  await mockApi(page, { permissions });
  await page.route(/\/api\/packages\/(admin\/)?p\d/, (route) => {
    const request = route.request();
    const { pathname } = new URL(request.url());
    if (pathname.endsWith("/duplicate")) {
      const { name } = request.postDataJSON() as { name: string };
      names.push(name);
      if (name === "Taken") return route.fulfill({ ...api(null, 409), body: JSON.stringify({ status: "error", statusCode: 409, message: "There is already a package with this name", data: null }) });
      return route.fulfill(api({ ...item, id: "p2", name, isActive: false }, 201));
    }
    if (request.method() !== "GET") {
      if (!canSave) return route.fulfill(api(null, 500));
      saved = { ...saved, ...(pathname.endsWith("/details") ? { details: { ...saved.details, ...request.postDataJSON() } } : request.postDataJSON()) };
    }
    return route.fulfill(api(pathname.endsWith("/p2") ? { ...item, id: "p2", name: names.at(-1), isActive: false } : saved));
  });
  await page.goto("/packages/p1");
  await expect(page.getByRole("heading", { name: "Langtang Trek" })).toBeVisible();
  return { names, failSaving: (fail: boolean) => void (canSave = !fail), tab: (name: string) => page.getByRole("button", { name, exact: true }) };
}

test("a package is duplicated under a new name, and the copy opens", async ({ page }) => {
  const { names } = await openPackage(page);
  await page.getByRole("button", { name: "Duplicate" }).click();
  const dialog = page.getByRole("dialog");
  const name = dialog.getByLabel("Name of the new package");
  await expect(name).toBeFocused();
  await expect(name).toHaveValue("Langtang Trek");
  await expect(dialog.getByRole("button", { name: "Duplicate" })).toBeDisabled();

  await name.fill("Taken");
  await name.press("Enter");
  await expect(dialog.getByText("There is already a package with this name")).toBeVisible();
  await name.fill(" Gosaikunda Trek ");
  await name.press("Enter");
  await expect(page).toHaveURL(/\/packages\/p2$/);
  await expect(dialog).toHaveCount(0);
  await expect(page.getByRole("heading", { name: "Gosaikunda Trek" })).toBeVisible();
  // The form shows the copy, not what was open before.
  await expect(page.getByLabel("Name", { exact: false }).first()).toHaveValue("Gosaikunda Trek");
  expect(names).toEqual(["Taken", "Gosaikunda Trek"]);
});

test("tabs show which parts aren't saved yet", async ({ page }) => {
  const { tab, failSaving } = await openPackage(page);
  await page.getByLabel("Days").first().fill("8");
  await expect(tab("Basics (not saved yet)")).toBeVisible();
  await tab("Overview").click();
  await page.getByLabel("Headline").fill("Changed");
  await expect(tab("Overview (not saved yet)")).toBeVisible();

  // A copy would miss these changes.
  await page.getByRole("button", { name: "Duplicate" }).click();
  await expect(page.getByRole("dialog")).toContainText("Save them first");
  await page.keyboard.press("Escape");

  failSaving(true);
  await page.getByRole("button", { name: "Save Overview" }).click();
  await expect(tab("Overview (not saved yet)")).toBeVisible();
  failSaving(false);
  await page.getByRole("button", { name: "Save Overview" }).click();
  await expect(tab("Overview")).toBeVisible();
  // Saving one tab leaves the other alone.
  await tab("Basics (not saved yet)").click();
  await expect(page.getByLabel("Days").first()).toHaveValue("8");
  await page.getByRole("button", { name: "Save Changes" }).click();
  await expect(tab("Basics")).toBeVisible();
});

test("parts that belong together share a tab, and links still open each part", async ({ page }) => {
  const { tab } = await openPackage(page);
  await tab("Travel info").click();
  const parts = page.getByRole("group", { name: "Travel info" });
  await expect(parts.getByRole("button")).toHaveText(["Useful info", "Know before you go", "Packing list", "FAQs"]);
  await parts.getByRole("button", { name: "FAQs" }).click();
  await expect(page).toHaveURL(/tab=faqs/);
  // The open tab leads nowhere else.
  await tab("Travel info").click();
  await expect(page).toHaveURL(/tab=faqs/);
  await page.reload();
  await expect(parts.getByRole("button", { name: "FAQs" })).toHaveAttribute("aria-pressed", "true");

  await page.goto(page.url().replace("tab=faqs", "tab=weather"));
  await page.locator("#weather-place").fill("Lukla");
  await expect(tab("Maps & weather (not saved yet)")).toBeVisible();
  await expect(tab("Weather (not saved yet)")).toBeVisible();
  for (const width of [360, 1440]) {
    await page.setViewportSize({ width, height: 800 });
    await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)).toBeLessThanOrEqual(0);
  }
});

test("duplicating needs permission to add packages", async ({ page }) => {
  await openPackage(page, EVERYTHING.filter((name) => name !== "create:package"));
  await expect(page.getByRole("button", { name: "Duplicate" })).toHaveCount(0);
});

test("publishing asks first, and leaves unsaved changes alone", async ({ page }) => {
  await openPackage(page);
  const header = page.locator("main");
  await expect(header.getByText("Published", { exact: true })).toBeVisible();
  await page.getByLabel("Days").first().fill("8");
  await page.getByRole("button", { name: "Unpublish" }).click();
  const request = page.waitForRequest((r) => r.method() === "PATCH");
  await page.getByRole("dialog").getByRole("button", { name: "Take off" }).click();
  expect((await request).postDataJSON()).toEqual({ isActive: false });
  await expect(page.getByText("Taken off the website.")).toBeVisible();
  await expect(header.getByText("Draft", { exact: true })).toBeVisible();
  await expect(page.getByLabel("Days").first()).toHaveValue("8");

  // Saving the form afterwards doesn't put it back.
  const save = page.waitForRequest((r) => r.method() === "PATCH");
  await page.getByRole("button", { name: "Save Changes" }).click();
  expect((await save).postDataJSON()).not.toHaveProperty("isActive");
  await page.getByRole("button", { name: "Publish", exact: true }).click();
  await page.getByRole("button", { name: "Publish now" }).click();
  await expect(header.getByText("Published", { exact: true })).toBeVisible();
});
