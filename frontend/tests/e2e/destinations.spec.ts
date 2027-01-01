import { expect, test } from "@playwright/test";

for (const width of [360, 768, 1024, 1440]) {
  test(`destinations page loads cleanly at ${width}px, with no sideways scrolling`, async ({ page }) => {
    const problems: string[] = [];
    page.on("pageerror", (error) => problems.push(error.message));
    page.on("console", (message) => message.type() === "error" && problems.push(message.text()));
    page.on("response", (response) => response.status() >= 400 && problems.push(`${response.status()} ${response.url()}`));

    await page.setViewportSize({ width, height: 900 });
    await page.goto("/destinations");
    await expect(page.getByRole("heading", { level: 1, name: "Destinations" })).toBeVisible();
    await expect(page.getByRole("link", { name: "Explore Nepal" })).toHaveAttribute("href", "/destinations/nepal");
    await expect(page.getByText(/^\d+ Packages?$/).first()).toBeVisible();
    await page.getByRole("contentinfo").scrollIntoViewIfNeeded();
    await page.waitForLoadState("networkidle");

    expect(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)).toBeLessThanOrEqual(0);
    expect(problems).toEqual([]);
  });
}

test("the menu leads to each region, with only its own packages", async ({ page }) => {
  await page.goto("/regions");
  await expect(page.getByRole("banner").getByRole("link", { name: "Search", exact: true })).toHaveCount(0);
  await page.getByRole("link", { name: "Explore Langtang" }).click();
  await expect(page).toHaveURL(/\/regions\/langtang$/);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Langtang Region");
  await expect(page.getByRole("heading", { level: 3 }).filter({ hasText: "Langtang Valley Trek" })).toBeVisible();
  await expect(page.getByRole("heading", { level: 3 }).filter({ hasText: "Everest" })).toHaveCount(0);
  await expect(page).toHaveTitle("Langtang Region Treks & Tours | Langtang Ri");

  for (const slug of ["langtang", "everest", "annapurna", "mustang"]) expect((await page.request.get(`/regions/${slug}`)).status()).toBe(200);
  const sitemap = await (await page.request.get("/sitemap.xml")).text();
  expect(sitemap).toContain("/regions/mustang<");
  expect(sitemap).not.toContain("/regions/humla<");
  // A region without packages opens, but isn't for search engines; one that doesn't exist is a 404.
  await page.goto("/regions/humla");
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute("content", /noindex/);
  expect((await page.request.get("/regions/atlantis")).status()).toBe(404);
});
