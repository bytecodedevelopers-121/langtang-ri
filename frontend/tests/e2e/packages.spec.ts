import { expect, test } from "@playwright/test";

for (const path of ["/packages", "/destinations/nepal"]) {
  for (const width of [360, 768, 1024, 1440]) {
    test(`${path} loads cleanly at ${width}px, with no sideways scrolling`, async ({ page }) => {
      const problems: string[] = [];
      page.on("pageerror", (error) => problems.push(error.message));
      page.on("console", (message) => message.type() === "error" && problems.push(message.text()));
      page.on("response", (response) => response.status() >= 400 && problems.push(`${response.status()} ${response.url()}`));

      await page.setViewportSize({ width, height: 900 });
      await page.goto(path);
      await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
      await page.getByRole("contentinfo").scrollIntoViewIfNeeded();
      await page.waitForLoadState("networkidle");

      expect(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)).toBeLessThanOrEqual(0);
      expect(problems).toEqual([]);
    });
  }
}

test("shows nine packages at a time and moves focus to the first new one", async ({ page }) => {
  await page.goto("/packages");
  const cards = page.getByRole("main").getByRole("article");
  await expect(cards).toHaveCount(9);
  await page.getByRole("button", { name: "Show More" }).click();
  await expect(cards).toHaveCount(17);
  await expect(cards.nth(9).getByRole("link").first()).toBeFocused();
  await expect(page.getByRole("button", { name: "Show More" })).toHaveCount(0);
});

test("keeps the filters in the address, so they survive a reload, and clears them", async ({ page }) => {
  await page.goto("/packages");
  const main = page.getByRole("main");
  await main.getByLabel("Destination").selectOption({ label: "Bhutan" });
  await expect(main.getByRole("status")).toHaveText("2 Packages");
  await main.getByLabel("Activities").selectOption({ label: "Hiking" });
  await expect(main.getByRole("status")).toHaveText("1 Package");
  await expect(page).toHaveURL(/destination=bhutan&activity=hiking$/);

  await page.reload();
  await expect(main.getByRole("article")).toHaveCount(1);
  await main.getByLabel("Price").selectOption({ label: "Under $500" });
  await expect(main.getByText("No packages match these filters.")).toBeVisible();

  await main.getByRole("button", { name: "Clear all" }).click();
  await expect(main.getByRole("status")).toHaveText("17 Packages");
  await expect(page).toHaveURL(/\/packages$/);
});

test("a destination's page lists only its own packages", async ({ page }) => {
  await page.goto("/destinations/tibet");
  await expect(page).toHaveTitle(/^Tibet Packages/);
  await expect(page.getByRole("status")).toHaveText("2 Packages");
  await expect(page.getByRole("main").getByLabel("Destination")).toHaveCount(0);
  expect((await page.goto("/destinations/atlantis"))?.status()).toBe(404);
});

test("an activity on the home page opens its packages", async ({ page }) => {
  await page.goto("/");
  await page.locator("#adventures").getByRole("link", { name: /Cycling/ }).click();
  await expect(page).toHaveURL(/\/packages\?activity=cycling$/);
  await expect(page.getByRole("heading", { name: "Kathmandu Valley Ride" })).toBeVisible();
});
