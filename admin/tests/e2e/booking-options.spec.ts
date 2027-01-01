import { expect, test, type Page } from "@playwright/test";
import { api, mockApi } from "./mock-api";

const START = {
  isOpen: false, maxTravelers: 10, deposits: [10, 20], cardFeePercent: 4,
  version: 0, updatedAt: null as string | null, updatedBy: null as string | null,
};

async function open(page: Page, permissions = ["read:booking-options", "update:booking-options"]) {
  await mockApi(page, { permissions });
  const sent: Record<string, unknown>[] = [];
  const answer = { status: 200 };
  let current = START;
  await page.route(/\/api\/booking-options/, (route) => {
    if (route.request().method() === "GET") return route.fulfill(api(current));
    const body = route.request().postDataJSON();
    sent.push(body);
    if (answer.status !== 200) return route.fulfill({ status: answer.status, json: { status: "error", message: "Someone else has changed the booking options.", data: null } });
    current = { ...body, version: current.version + 1, updatedAt: "2026-12-29T06:00:00.000Z", updatedBy: "Asha" };
    return route.fulfill(api(current));
  });
  await page.goto("/booking-options");
  return { sent, answer };
}

test("changes prices and opens booking on the website", async ({ page }) => {
  const { sent } = await open(page);
  await expect(page.getByText("These are example prices.")).toBeVisible();
  // Trip prices and add-ons belong to each package.
  await expect(page.getByRole("button", { name: "+ Add Add-on" })).toHaveCount(0);
  await expect(page.getByText("Group discounts")).toHaveCount(0);
  const deposits = page.getByRole("region", { name: "Deposits" }).getByLabel("Percent of the total");
  await expect(deposits.nth(0)).toHaveValue("10");
  await expect(deposits.nth(1)).toHaveValue("20");

  await page.getByLabel("Take bookings on the website").check();
  await page.getByRole("button", { name: "Save Booking Options" }).click();

  await expect(page.getByText("The website is taking bookings.")).toBeVisible();
  await expect(page.getByText("You have unsaved changes")).toBeHidden();
  await expect(page.getByText(/Last saved .* by Asha/)).toBeVisible();
  expect(sent[0]).toMatchObject({ version: 0, isOpen: true, deposits: [10, 20] });

  // The next save builds on what was saved.
  await page.getByLabel("Card fee (%)").fill("3.5");
  await page.getByRole("button", { name: "Save Booking Options" }).click();
  await expect.poll(() => sent.length).toBe(2);
  expect(sent[1]).toMatchObject({ version: 1, cardFeePercent: 3.5 });
});

test("points out mistakes, and keeps the changes when someone else saved first", async ({ page }) => {
  const { sent, answer } = await open(page);
  await page.getByRole("button", { name: "+ Add Deposit" }).click();
  await page.locator("#deposit-2").fill("10");
  const save = page.getByRole("button", { name: "Save Booking Options" });
  await save.click();
  await expect(page.getByText("This deposit is already in the list")).toBeVisible();
  expect(sent).toHaveLength(0);

  await page.locator("#deposit-2").fill("30");
  answer.status = 409;
  await save.click();
  await expect(page.getByRole("main").getByText("Someone else has changed the booking options.")).toBeVisible();
  await expect(page.getByRole("status").filter({ hasText: "Someone else has changed" })).toBeVisible();
  await expect(page.locator("#deposit-2")).toHaveValue("30");
  await expect(page.getByText("You have unsaved changes")).toBeVisible();
});

test("someone who may only look can't change them", async ({ page }) => {
  await open(page, ["read:booking-options"]);
  await expect(page.getByText("You can look at these, but not change them.")).toBeVisible();
  await expect(page.getByLabel("Largest group")).toBeDisabled();
  await expect(page.getByRole("button", { name: "Save Booking Options" })).toBeDisabled();
});
