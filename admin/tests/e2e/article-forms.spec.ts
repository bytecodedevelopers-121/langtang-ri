import { expect, test, type Page } from "@playwright/test";
import { api, listOf, mockApi } from "./mock-api";

const dates = { createdAt: "2026-05-01T00:00:00.000Z", updatedAt: "2026-05-01T00:00:00.000Z", deletedAt: null };
const meta = { metaTitle: "For Google", metaKeywords: "nepal", metaDescription: "A guide" };
const author = { id: "w1", name: "Pasang Tamang", slug: "pasang", isActive: true, ...dates };
const category = { id: "c1", title: "Trekking tips", slug: "tips", typeId: "t1", isActive: true, ...dates };
const blog = {
  id: "b1", title: "When to walk in Langtang", slug: "when-to-walk", abstract: "Month by month", content: "<p>Go in <strong>April</strong>.</p>",
  blogDate: "2026-05-01T00:00:00.000Z", isActive: true, isFeatured: false, authors: [author], categories: [category], meta, ...dates,
};
const privacy = { id: "g1", title: "Privacy policy", slug: "privacy-policy", content: "<p>We keep little.</p>", pageOrder: 3, isActive: true, parentId: "g2", meta, ...dates };
const legal = { ...privacy, id: "g2", title: "Legal", slug: "legal", parentId: null };

async function open(page: Page, path: string) {
  const saves: unknown[] = [];
  await mockApi(page, { permissions: ["blog", "page", "blog-author", "category", "category-type", "media"].flatMap((name) => [`read:${name}`, `update:${name}`, `create:${name}`]) });
  const answer = (pattern: RegExp, data: unknown) =>
    page.route(pattern, (route) => {
      if (route.request().method() !== "GET") saves.push(route.request().postDataJSON());
      return route.fulfill(api(data));
    });
  await answer(/\/api\/(admin\/)?blog-authors/, listOf([author]));
  await answer(/\/api\/(admin\/)?category-types/, listOf([{ id: "t1", key: "blog", title: "Blog", isActive: true, ...dates }]));
  await answer(/\/api\/(admin\/)?categories/, listOf([category]));
  await answer(/\/api\/attachments/, []);
  // Later than the page itself, as can happen on a slow connection.
  await page.route(/\/api\/pages\/admin\/all/, async (route) => {
    await new Promise((resolve) => setTimeout(resolve, 600));
    await route.fulfill(api(listOf([privacy, legal])));
  });
  await answer(/\/api\/blogs\/(admin\/)?b1/, blog);
  await answer(/\/api\/pages\/(admin\/)?g1/, privacy);
  await page.goto(path);
  await expect(page.getByLabel(/^Title/)).toBeVisible();
  return saves;
}

test("a blog post has its settings beside the text, and saves every field", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  const saves = await open(page, "/blogs/b1");
  const side = page.getByRole("complementary").filter({ has: page.getByRole("heading", { name: "Visibility" }) });
  await expect(side.getByText("Pasang Tamang", { exact: true }).first()).toBeVisible();
  await expect(side.getByText("Trekking tips", { exact: true }).first()).toBeVisible();
  await expect(side.getByRole("button", { name: "Choose image" })).toHaveCount(2);
  const [text, settings] = await Promise.all([page.locator(".ProseMirror").boundingBox(), side.boundingBox()]);
  expect(settings!.x).toBeGreaterThan(text!.x + text!.width);

  await side.getByLabel(/^Feature/).check();
  await side.getByLabel(/^Date/).fill("2026-06-02");
  await page.getByRole("button", { name: "Save Changes" }).click();
  await expect(page).toHaveURL(/\/blogs$/);
  expect(saves).toEqual([{
    title: blog.title, slug: blog.slug, abstract: blog.abstract, content: blog.content, blogDate: "2026-06-02",
    isActive: true, isFeatured: true, authorIds: ["w1"], categoryIds: ["c1"], ...meta,
  }]);
});

test("a blog post without a text shows the problem", async ({ page }) => {
  const saves = await open(page, "/blogs/create");
  await expect(page.locator(".ProseMirror")).toBeVisible();
  await expect(page.getByText("You have unsaved changes")).toBeHidden();
  await page.getByLabel(/^Title/).fill("A new post");
  await page.getByRole("button", { name: "Add", exact: true }).click();
  await expect(page.getByText("Content is required")).toBeInViewport();
  expect(saves).toHaveLength(0);

  // Typed and removed again is still empty. A list that was only just started stays.
  const text = page.locator(".ProseMirror");
  await text.click();
  await page.keyboard.type("Hi");
  await expect(page.getByText("Content is required")).toBeHidden();
  await page.keyboard.press("ControlOrMeta+A");
  await page.keyboard.press("Delete");
  await expect(page.getByText("Content is required")).toBeVisible();
  await page.keyboard.type("- ");
  await expect(text.locator("li")).toHaveCount(1);
  await page.keyboard.type("Boots");
  await expect(text.locator("li")).toHaveText("Boots");
});

test("a page has its settings beside the text, and saves every field", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  const saves = await open(page, "/pages/g1");
  const side = page.getByRole("complementary").filter({ has: page.getByRole("heading", { name: "Visibility" }) });
  await expect(side.getByLabel("Parent Page")).toHaveValue("g2");
  await side.getByLabel("Active").uncheck();
  await side.getByLabel("Parent Page").selectOption("");
  await page.getByRole("button", { name: "Save Changes" }).click();
  await expect(page).toHaveURL(/\/pages$/);
  expect(saves).toEqual([{ title: privacy.title, slug: privacy.slug, content: privacy.content, parentId: null, pageOrder: 3, isActive: false, ...meta }]);
});

test("on a phone the settings follow the text", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  for (const path of ["/blogs/b1", "/pages/g1"]) {
    await open(page, path);
    const [text, settings] = await Promise.all([page.locator(".ProseMirror").boundingBox(), page.getByRole("heading", { name: "Visibility" }).boundingBox()]);
    expect(settings!.y).toBeGreaterThan(text!.y + text!.height);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
  }
});
