import { expect, test } from "@playwright/test";
import { mockApi } from "./mock-api";

test("a page that fails to load keeps the menu, and opens after a reload", async ({ page }) => {
  await mockApi(page, { permissions: ["read:package"] });
  let isBroken = true;
  await page.route(/PackagesPage\.tsx/, (route) => (isBroken ? route.abort() : route.continue()));
  await page.goto("/dashboard");
  await page.getByRole("link", { name: "Packages", exact: true }).click();
  await expect(page.getByRole("heading", { name: "This page couldn’t be opened" })).toBeVisible();
  await expect(page.getByText("Unexpected Application Error")).toHaveCount(0);

  // The other pages still work.
  await page.getByRole("link", { name: "Dashboard" }).click();
  await expect(page.getByRole("heading", { name: "This page couldn’t be opened" })).toBeHidden();
  await page.getByRole("link", { name: "Packages", exact: true }).click();

  isBroken = false;
  await page.getByRole("button", { name: "Reload the page" }).click();
  await expect(page.getByRole("heading", { name: "Packages", level: 1 })).toBeVisible();
});
