import { expect, test, type Page } from "@playwright/test";
import { api, listOf, mockApi } from "./mock-api";

const coupon = {
  id: "c1", code: "SPRING10", name: "Spring newsletter", type: "PERCENT", value: 10, maxDiscount: null as number | null, minSubtotal: 0, startsOn: null as string | null, endsOn: "2099-04-30" as string | null, maxUses: 10 as number | null, maxUsesPerCustomer: null,
  isActive: true, packages: null as { id: string; slug: string; name: string }[] | null, state: "active", usedCount: 3, bookings: 4, totalDiscount: 412.5, version: 2, createdAt: "2026-12-28T06:00:00.000Z", editedAt: "2026-12-28T06:00:00.000Z", updatedBy: "Asha",
};
const unused = { ...coupon, id: "c2", code: "FIFTY-OFF", name: "Partner", type: "FIXED", value: 50, minSubtotal: 500, endsOn: null, maxUses: null, usedCount: 0, bookings: 0, totalDiscount: 0, state: "off", isActive: false, packages: [{ id: "p1", slug: "langtang", name: "Langtang Trek" }] };
const ALL = ["read:coupon", "create:coupon", "update:coupon", "delete:coupon", "read:booking", "read:package"];

async function open(page: Page, path: string, permissions = ALL) {
  await mockApi(page, { permissions });
  let coupons = [coupon, unused];
  const sent: { method: string; body: Record<string, unknown> | null }[] = [];
  const answer = { conflict: false };
  await page.route(/\/api\/packages\/admin\/all/, (route) => route.fulfill(api(listOf([{ id: "p1", name: "Langtang Trek", isActive: true }, { id: "p2", name: "Everest Trek", isActive: false }]))));
  await page.route(/\/api\/coupons/, (route) => {
    const request = route.request();
    const { pathname, searchParams } = new URL(request.url());
    const method = request.method();
    if (method !== "GET") sent.push({ method, body: method === "DELETE" ? null : request.postDataJSON() });
    if (method !== "GET" && answer.conflict) return route.fulfill(api(null, 409, "Someone else has changed this coupon since you opened it. Reload the page to see their changes."));
    const one = coupons.find(({ id }) => pathname.endsWith(`/${id}`));
    if (method === "DELETE") coupons = coupons.filter((item) => item !== one);
    if (method !== "GET") return route.fulfill(api(one ?? coupon));
    if (one) return route.fulfill(api(one));
    return route.fulfill(api(listOf(coupons.filter(({ state }) => !searchParams.get("state") || state === searchParams.get("state")))));
  });
  await page.goto(path);
  return { sent, answer };
}

test("lists coupons with their rules and use, and filters them", async ({ page }) => {
  await open(page, "/coupons");
  await expect(page.getByRole("navigation").getByRole("link", { name: "Coupons" })).toBeVisible();
  await expect(page.getByRole("row", { name: /SPRING10.*10%.*Every package.*Until 30 Apr 2099.*3 of 10.*\$412\.50 off.*Active/ })).toBeVisible();
  const other = page.getByRole("row", { name: /FIFTY-OFF.*\$50\.00.*From \$500\.00.*Langtang Trek.*Always.*Off/ });
  await expect(other).toBeVisible();
  await page.getByLabel("State").selectOption("Off");
  await expect(page).toHaveURL(/\/coupons\?state=off$/);
  await expect(page.locator("tbody tr")).toHaveCount(1);
  await other.click();
  await expect(page.getByRole("heading", { level: 1 })).toContainText("FIFTY-OFF");
  await page.getByRole("link", { name: "Back", exact: true }).click();
  await expect(page).toHaveURL(/\/coupons\?state=off$/);
});

test("deletes only a coupon without bookings", async ({ page }) => {
  const { sent } = await open(page, "/coupons");
  await expect(page.locator("tbody tr")).toHaveCount(2);
  await expect(page.getByRole("button", { name: "Delete" })).toHaveCount(1);
  await page.getByRole("button", { name: "Delete" }).click();
  const dialog = page.getByRole("dialog");
  await expect(dialog).toContainText('Delete "FIFTY-OFF"?');
  await dialog.getByRole("button", { name: /Delete|Confirm/ }).click();
  await expect(page.locator("tbody tr")).toHaveCount(1);
  expect(sent).toEqual([{ method: "DELETE", body: null }]);
});

test("adds a coupon, after pointing out the mistakes", async ({ page }) => {
  const { sent } = await open(page, "/coupons/create");
  const add = page.getByRole("button", { name: "Add", exact: true });
  await page.getByLabel("Code").fill("no spaces");
  await page.getByLabel("Discount (%)").fill("55");
  await page.getByLabel("First day").fill("2099-02-02");
  await page.getByLabel("Last day").fill("2099-02-01");
  await page.getByLabel("Uses in all").fill("1.5");
  await page.getByLabel("Can be used for").selectOption("some");
  await add.click();
  for (const message of ["Use 3 to 40 letters, numbers and dashes", "Enter a name", "Enter a whole number"]) await expect(page.getByText(message)).toBeVisible();
  await page.getByLabel("Code").fill("partner-50");
  await page.getByLabel("Name").fill("Partner");
  await page.getByLabel("Uses in all").fill("20");
  await add.click();
  for (const message of ["Must be 50 or less", "Must be on or after the first day", "Choose at least one package"]) await expect(page.getByText(message)).toBeVisible();
  expect(sent).toHaveLength(0);

  await page.getByLabel("Takes off at most (US$)").fill("10");
  await page.getByLabel("Kind of discount").selectOption("FIXED");
  await expect(page.getByLabel("Takes off at most (US$)")).toHaveCount(0);
  await page.getByLabel("Discount (US$)").fill("50");
  await page.getByLabel("Last day").fill("2099-03-01");
  await page.getByLabel("Add a package").selectOption("Langtang Trek");
  await add.click();
  await expect(page.getByText("Must be at least 100, twice the discount")).toBeVisible();
  await page.getByLabel("Smallest booking (US$)").fill("400");
  await add.click();
  await expect(page).toHaveURL(/\/coupons$/);
  expect(sent).toEqual([{
    method: "POST",
    body: { code: "PARTNER-50", name: "Partner", type: "FIXED", value: 50, maxDiscount: null, minSubtotal: 400, startsOn: "2099-02-02", endsOn: "2099-03-01", maxUses: 20, maxUsesPerCustomer: null, packageIds: ["p1"], isActive: true },
  }]);
});

test("changes a coupon, but not the code of one with bookings, and keeps the changes when someone else saved first", async ({ page }) => {
  const { sent, answer } = await open(page, "/coupons/c1");
  await expect(page.getByLabel("Code")).toHaveAttribute("readonly");
  await expect(page.getByText("3 of 10")).toBeVisible();
  await expect(page.getByRole("link", { name: "See its bookings" })).toHaveAttribute("href", "/bookings?date=all&couponId=c1");
  await page.getByLabel("Uses in all").fill("");
  await page.getByLabel("Travellers can use this coupon").uncheck();
  answer.conflict = true;
  await page.getByRole("button", { name: "Save Changes" }).click();
  await expect(page.getByRole("main").getByText("Someone else has changed this coupon since you opened it.")).toBeVisible();
  await expect(page.getByLabel("Travellers can use this coupon")).not.toBeChecked();
  await expect(page.getByText("You have unsaved changes")).toBeVisible();
  answer.conflict = false;
  await page.getByRole("button", { name: "Save Changes" }).click();
  await expect(page).toHaveURL(/\/coupons$/);
  expect(sent.at(-1)).toMatchObject({ method: "PUT", body: { version: 2, code: "SPRING10", isActive: false, maxUses: null, endsOn: "2099-04-30", packageIds: null } });
});

test("someone who may only look can't add, change or delete", async ({ page }) => {
  await open(page, "/coupons", ["read:coupon"]);
  await expect(page.locator("tbody tr")).toHaveCount(2);
  await expect(page.getByRole("button", { name: "+ Add coupon" })).toHaveCount(0);
  await expect(page.getByRole("button", { name: "Delete" })).toHaveCount(0);
  await page.getByRole("link", { name: "FIFTY-OFF" }).click();
  await expect(page.getByText("You can look at this coupon, but not change it.")).toBeVisible();
  await expect(page.getByLabel("Name")).toBeDisabled();
  await expect(page.getByRole("button", { name: "Save Changes" })).toBeDisabled();
  // Its package shows, although the list of packages can't be seen.
  await expect(page.getByText("Langtang Trek")).toBeVisible();
});

test("needs permission to open", async ({ page }) => {
  await open(page, "/coupons", ["read:booking"]);
  await expect(page.getByRole("heading", { name: "Coupons" })).toHaveCount(0);
  await expect(page.getByRole("navigation").getByRole("link", { name: "Coupons" })).toHaveCount(0);
});

for (const path of ["/coupons", "/coupons/c1", "/coupons/create"]) {
  test(`${path} fits a phone`, async ({ page }) => {
    await page.setViewportSize({ width: 360, height: 740 });
    await open(page, path);
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)).toBeLessThanOrEqual(0);
  });
}
