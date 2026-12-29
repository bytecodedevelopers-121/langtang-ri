import { expect, test, type Page, type Route } from "@playwright/test";
import { api, listOf, mockApi } from "./mock-api";

const names = Array.from({ length: 45 }, (_, index) => `Trek ${index + 1}`);
const item = (name: string, index: number) => ({
  id: `p${index + 1}`, slug: `trek-${index + 1}`, name, imageUrl: null, price: 690, durationDays: 7, seasons: ["APR_MAY"], isFeatured: false, sortOrder: index, isActive: index !== 1,
  destinationId: "d1", destination: { slug: "nepal", name: "Nepal" }, activityId: "a1", activity: { slug: "trekking", name: "Trekking" }, details: null, route: null, departures: [], groupPrices: [], tripMaps: [],
});

/** 45 packages that can be searched, paged, switched, deleted and put in order. */
async function mockPackages(page: Page) {
  await mockApi(page, { permissions: ["read:package", "create:package", "update:package", "delete:package", "read:destination", "read:activity"] });
  await page.route(/\/destinations\/admin\/all/, (route) => route.fulfill(api(listOf([{ id: "d1", name: "Nepal" }, { id: "d2", name: "Tibet" }]))));
  let items = names.map(item);
  await page.route(/\/api\/packages/, (route: Route) => {
    const request = route.request();
    const url = new URL(request.url());
    if (request.method() === "PATCH") {
      items = items.map((one) => (url.pathname.endsWith(`/${one.id}`) ? { ...one, ...request.postDataJSON() } : one));
      return route.fulfill(api(null));
    }
    if (request.method() === "DELETE") {
      items = items.filter(({ id }) => !url.pathname.endsWith(`/${id}`));
      return route.fulfill(api(null));
    }
    if (request.method() === "PUT") return route.fulfill(api(null));
    const one = items.find(({ id }) => url.pathname.endsWith(`/${id}`));
    if (one) return route.fulfill(api(one));
    const get = (name: string) => url.searchParams.get(name);
    const [current, perPage] = [Number(get("page") ?? 1), Number(get("perPage") ?? 20)];
    const found = get("destinationId") === "d2" ? [] : items.filter(({ name }) => name.toLowerCase().includes((get("search") ?? "").toLowerCase()));
    return route.fulfill(api(listOf(found.slice((current - 1) * perPage, current * perPage), { page: current, total: found.length, perPage })));
  });
}

const rows = (page: Page) => page.locator("tbody tr").filter({ hasText: "Trek" });

test("a list keeps its page, search and filters in the address, and after opening an item", async ({ page }) => {
  await mockPackages(page);
  await page.goto("/packages");
  await expect(rows(page)).toHaveCount(20);

  await page.getByRole("button", { name: "Next →" }).click();
  await expect(page).toHaveURL(/\/packages\?page=2$/);
  await expect(rows(page).first()).toContainText("Trek 21");

  // A search starts again from the first page.
  await page.getByPlaceholder("Search packages…").fill("trek 4");
  await expect(page).toHaveURL(/\/packages\?search=trek\+4$/);
  await expect(rows(page)).toHaveCount(7);
  await page.reload();
  await expect(rows(page)).toHaveCount(7);

  await rows(page).first().getByText("Nepal").click();
  await expect(page).toHaveURL(/\/packages\/p4$/);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Trek 4");
  await expect(page.getByRole("link", { name: "View on website" })).toHaveAttribute("href", /\/packages\/trek-4$/);
  await page.getByRole("link", { name: "Back", exact: true }).click();
  await expect(page).toHaveURL(/\/packages\?search=trek\+4$/);

  await page.getByLabel("Destination", { exact: true }).selectOption("Tibet");
  await expect(page.getByText("Nothing matches. Try another search or filter.")).toBeVisible();
  await page.getByRole("button", { name: "Clear", exact: true }).click();
  await expect(page).toHaveURL(/\/packages$/);
  await expect(rows(page)).toHaveCount(20);
});

test("switches an item on and off from the list, without opening it", async ({ page }) => {
  await mockPackages(page);
  await page.goto("/packages");
  const toggle = page.getByRole("switch", { name: "Show Trek 1 on the website", exact: true });
  await expect(toggle).toBeChecked();
  await expect(rows(page).nth(1).getByRole("link", { name: "View on website" })).toHaveCount(0);
  const request = page.waitForRequest((r) => r.method() === "PATCH");
  await toggle.click();
  expect((await request).postDataJSON()).toEqual({ isActive: false });
  await expect(toggle).not.toBeChecked();
  await expect(page).toHaveURL(/\/packages$/);
});

test("puts every page of a list in order", async ({ page }) => {
  await mockPackages(page);
  await page.goto("/packages");
  await page.getByRole("button", { name: "Change order" }).click();
  const panel = page.getByRole("dialog");
  await expect(panel.getByRole("listitem")).toHaveCount(45);
  await panel.getByRole("listitem").last().getByRole("button", { name: "Move to top" }).click();
  const request = page.waitForRequest((r) => r.method() === "PUT" && r.url().endsWith("/packages/order"));
  await panel.getByRole("button", { name: "Save Order" }).click();
  const { ids } = (await request).postDataJSON();
  expect(ids).toHaveLength(45);
  expect(ids.slice(0, 2)).toEqual(["p45", "p1"]);
  await expect(panel).toHaveCount(0);
});

test("deleting the only item on the last page goes back a page", async ({ page }) => {
  await mockPackages(page);
  await page.goto("/packages?page=3");
  await expect(rows(page)).toHaveCount(5);
  for (let left = 4; left >= 0; left--) {
    await rows(page).first().getByRole("button", { name: "Delete" }).click();
    await page.getByRole("dialog").getByRole("button", { name: "Delete" }).click();
    if (left > 0) await expect(rows(page)).toHaveCount(left);
  }
  await expect(page).toHaveURL(/\/packages\?page=2$/);
  await expect(rows(page)).toHaveCount(20);
});

test("warns before losing changes, in any tab of a package, but not after saving", async ({ page }) => {
  await mockPackages(page);
  await page.goto("/packages/p1?tab=overview");
  await page.locator("#headline").fill("Changed");
  await page.getByRole("button", { name: "Basics" }).click();
  await expect(page.getByText("You have unsaved changes")).toBeHidden();

  let asked = 0;
  page.on("dialog", (dialog) => (asked++, dialog.dismiss()));
  await page.getByRole("link", { name: "Back", exact: true }).click();
  await expect.poll(() => asked).toBe(1);
  await expect(page).toHaveURL(/\/packages\/p1/);

  await page.getByRole("button", { name: "Overview (not saved yet)" }).click();
  await expect(page.locator("#headline")).toHaveValue("Changed");
  await page.getByRole("button", { name: "Save Overview" }).click();
  await expect(page.getByText("You have unsaved changes")).toHaveCount(0);
  await page.getByRole("link", { name: "Back", exact: true }).click();
  await expect(page).toHaveURL(/\/packages$/);
  expect(asked).toBe(1);
});
