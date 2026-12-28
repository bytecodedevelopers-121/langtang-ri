import { expect, test } from "@playwright/test";

const pages = [
  { path: "/company-documents", title: "Certificates & Documents" },
  { path: "/awards", title: "Awards" },
];

for (const { path, title, width } of pages.flatMap((entry) => [360, 768, 1024, 1440].map((width) => ({ ...entry, width })))) {
  test(`${path} loads cleanly at ${width}px, with no sideways scrolling`, async ({ page }) => {
    const problems: string[] = [];
    page.on("pageerror", (error) => problems.push(error.message));
    page.on("console", (message) => message.type() === "error" && problems.push(message.text()));
    page.on("response", (response) => response.status() >= 400 && problems.push(`${response.status()} ${response.url()}`));

    await page.setViewportSize({ width, height: 900 });
    await page.goto(path);
    await expect(page.getByRole("heading", { level: 1, name: title, exact: true })).toBeVisible();
    await page.getByRole("contentinfo").scrollIntoViewIfNeeded();
    await page.waitForLoadState("networkidle");

    expect(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)).toBeLessThanOrEqual(0);
    expect(problems).toEqual([]);
  });
}

test("opens the chosen document, moves with the arrow keys and closes with Escape", async ({ page }) => {
  await page.goto("/company-documents");
  const second = page.getByRole("region", { name: "Documents" }).getByRole("listitem").nth(1).getByRole("button");
  await second.click();
  const viewer = page.getByRole("dialog", { name: "Company documents" });
  await expect(viewer.getByText(/^2 of \d+$/)).toBeVisible();
  await page.keyboard.press("ArrowRight");
  await expect(viewer.getByText(/^3 of \d+$/)).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(viewer).toHaveCount(0);
  await expect(second).toBeFocused();
});

test("is linked from the footer, which marks the current page", async ({ page }) => {
  await page.goto("/about");
  const links = page.getByRole("contentinfo").getByRole("navigation", { name: "Quick Links" });
  await links.getByRole("link", { name: "Certificates" }).click();
  await expect(page).toHaveURL("/company-documents");
  await expect(links.getByRole("link", { name: "Certificates" })).toHaveAttribute("aria-current", "page");
});

test("opens an award by its name", async ({ page }) => {
  await page.goto("/awards");
  await page.getByRole("button", { name: /Letter of Appreciation 2/ }).click();
  await expect(page.getByRole("dialog", { name: "Awards" }).getByText(/^2 of \d+$/)).toBeVisible();
  await page.getByRole("button", { name: "Close awards" }).click();
  await expect(page.getByRole("dialog")).toHaveCount(0);
});
