import { expect, test } from "@playwright/test";

for (const width of [360, 768, 1024, 1440]) {
  test(`about page loads cleanly at ${width}px, with no sideways scrolling`, async ({ page }) => {
    const problems: string[] = [];
    page.on("pageerror", (error) => problems.push(error.message));
    page.on("console", (message) => message.type() === "error" && problems.push(message.text()));
    page.on("response", (response) => response.status() >= 400 && problems.push(`${response.status()} ${response.url()}`));

    await page.setViewportSize({ width, height: 900 });
    await page.goto("/about");
    await expect(page.getByRole("heading", { level: 1, name: "About Us" })).toBeVisible();
    for (const section of await page.locator("main > section").all()) await section.scrollIntoViewIfNeeded();
    await page.waitForLoadState("networkidle");

    expect(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)).toBeLessThanOrEqual(0);
    expect(problems).toEqual([]);
  });
}

test("is reached from the home page and leads back through the breadcrumb", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("link", { name: "Know More" }).click();
  await expect(page).toHaveURL("/about");
  await expect(page).toHaveTitle("About Us | Langtang Ri");
  await page.getByRole("navigation", { name: "Breadcrumb" }).getByRole("link", { name: "Home" }).click();
  await expect(page).toHaveURL("/");
});

test("shows its text, photos and milestones", async ({ page }) => {
  await page.goto("/about");
  await expect(page.getByRole("main").getByRole("heading", { level: 2 })).toHaveText(["Unforgettable travel experiences", "Mission", "Vision", "Values", "Our Journey", "Gathering moments"]);
  await expect(page.getByRole("img", { name: "Hiker in a blue jacket crossing open grassland" })).toBeVisible();
  await expect(page.locator("#history li")).toHaveCount(6);
  await expect(page.getByText("Since 1991, we have been designing")).toBeVisible();
});
