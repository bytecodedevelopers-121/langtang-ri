import { expect, test, type Page } from "@playwright/test";
import { api, listOf, mockApi } from "./mock-api";

async function open(page: Page, permissions = ["read:website", "publish:website"]) {
  let saved: Record<string, unknown>[] = [{ path: "/team", metaTitle: "Our guides", metaDescription: null }];
  const sent: Record<string, unknown>[] = [];
  await mockApi(page, { permissions });
  await page.route(/\/api\/destinations\?/, (route) => route.fulfill(api(listOf([{ slug: "nepal", name: "Nepal" }]))));
  await page.route(/\/api\/page-seo/, (route) => {
    if (route.request().method() === "PUT") {
      const body = route.request().postDataJSON() as Record<string, unknown>;
      sent.push(body);
      saved = [...saved.filter(({ path }) => path !== body.path), body];
    }
    return route.fulfill(api(saved));
  });
  await page.goto("/seo");
  return sent;
}

test("the SEO screen lists every page without an editor, and changes one", async ({ page }) => {
  const sent = await open(page);
  await expect(page.getByRole("row", { name: /Our Team.*Our guides.*Yours/ })).toBeVisible();
  await expect(page.getByRole("row", { name: /\/destinations\/nepal.*Nepal Packages.*Standard/ })).toBeVisible();
  await expect(page.getByRole("row", { name: /\/regions\/langtang/ })).toBeVisible();

  await page.getByRole("button", { name: "Edit SEO of Nepal", exact: true }).click();
  const drawer = page.getByRole("dialog");
  await expect(drawer.getByRole("figure", { name: "Google preview" })).toContainText("Nepal Packages | Langtang Ri");
  await drawer.getByLabel("SEO title").fill("a".repeat(121));
  await drawer.getByRole("button", { name: "Save SEO" }).click();
  await expect(drawer.getByText("Keep this under 120 characters")).toBeVisible();
  await drawer.getByLabel("SEO title").fill("Nepal Treks 2027");
  await expect(drawer.getByRole("figure", { name: "Google preview" })).toContainText("Nepal Treks 2027 | Langtang Ri");
  await drawer.getByLabel("SEO title").press("Enter");
  await expect(page.getByText("SEO saved.")).toBeVisible();
  await expect(drawer).toHaveCount(0);
  expect(sent).toEqual([{ path: "/destinations/nepal", metaTitle: "Nepal Treks 2027", metaDescription: null }]);
  await expect(page.getByRole("row", { name: /Nepal Treks 2027.*Yours/ })).toBeVisible();
});

test("someone who may only look can't change SEO", async ({ page }) => {
  await open(page, ["read:website"]);
  await expect(page.getByRole("row", { name: /Our guides/ })).toBeVisible();
  await expect(page.getByRole("button", { name: /Edit SEO/ })).toHaveCount(0);
});

for (const width of [360, 1440]) {
  test(`the SEO screen fits at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await open(page);
    await page.getByRole("button", { name: "Edit SEO of Our Team" }).click();
    await expect(page.getByRole("dialog")).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)).toBeLessThanOrEqual(0);
    if (process.env.SHOTS) await page.screenshot({ path: `${process.env.SHOTS}/seo-screen-${width}.png`, animations: "disabled" });
  });
}
