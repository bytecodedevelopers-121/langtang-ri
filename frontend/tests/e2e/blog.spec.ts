import { expect, test } from "@playwright/test";

const article = "/blog/best-time-to-visit-nepal";

for (const path of ["/blog", article]) {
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

test("pages, filters, searches and sorts, all kept in the address", async ({ page }) => {
  await page.goto("/blog");
  const main = page.getByRole("main");
  const cards = main.getByRole("article");
  const count = main.getByRole("status");
  await expect(cards).toHaveCount(9);

  await main.getByRole("link", { name: "Page 2" }).click();
  await expect(cards).toHaveCount(3);
  await expect(page).toHaveURL(/\?page=2#articles$/);

  // A new filter goes back to the first page.
  await main.getByRole("button", { name: /^Trekking Guides/ }).click();
  await expect(count).toHaveText("Showing 4 Articles");
  await expect(page).toHaveURL(/\/blog\?category=trekking-guides$/);

  await main.getByLabel("Search articles").pressSequentially("langtang");
  await expect(count).toHaveText("Showing 1 Article");
  await page.reload();
  await expect(count).toHaveText("Showing 1 Article");
  await expect(main.getByLabel("Search articles")).toHaveValue("langtang");

  await main.getByLabel("Search articles").fill("zzz");
  await expect(main.getByText("No articles match.")).toBeVisible();
  await main.getByLabel("Search articles").fill("");
  await main.getByRole("button", { name: /^All Stories/ }).click();
  await main.getByLabel("Sort").selectOption("oldest");
  await expect(cards.first()).toContainText("Tea house manners");
  await expect(page).toHaveURL(/\/blog\?sort=oldest$/);
});

test("opens an article and jumps to a heading from the contents box", async ({ page }) => {
  await page.goto("/blog");
  await page.getByRole("link", { name: /^Read More: Best Time/ }).click();
  await expect(page).toHaveURL(new RegExp(`${article}$`));
  await expect(page).toHaveTitle(/^Best Time to Visit Nepal/);

  await page.getByRole("navigation", { name: "Blog content" }).getByRole("link", { name: "Nepal month by month" }).click();
  await expect(page.getByRole("heading", { name: "Nepal month by month" })).toBeInViewport();
  // Three others follow, those sharing a category first, and never the post itself.
  const related = page.getByRole("listitem").filter({ has: page.getByRole("link", { name: /^Read More: / }) });
  await expect(page.getByRole("heading", { name: "Other Related Blogs" })).toBeVisible();
  await expect(related).toHaveCount(3);
  await expect(related.filter({ hasText: "Best Time to Visit Nepal in 2027" })).toHaveCount(0);

  await page.getByRole("link", { name: "Back to Blog page" }).click();
  await expect(page).toHaveURL(/\/blog$/);
});

test("an unknown article is a 404", async ({ page }) => {
  expect((await page.goto("/blog/nope"))?.status()).toBe(404);
});
