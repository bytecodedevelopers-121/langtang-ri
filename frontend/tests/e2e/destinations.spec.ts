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
