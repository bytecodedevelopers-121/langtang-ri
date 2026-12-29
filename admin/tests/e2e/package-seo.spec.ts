import { expect, test } from "@playwright/test";
import { api, mockApi } from "./mock-api";

const item = {
  id: "p1", slug: "langtang", name: "Langtang Trek", imageUrl: null, price: 690, durationDays: 7, seasons: ["APR_MAY"], isFeatured: false, mapLocation: null, sortOrder: 0, isActive: true,
  metaTitle: null, metaDescription: null, imageAlt: null,
  destinationId: "d1", destination: { slug: "nepal", name: "Nepal" }, activityId: "a1", activity: { slug: "trekking", name: "Trekking" }, route: null, departures: [], groupPrices: [], tripMaps: [],
  details: {
    headline: "", overview: "<p>Seven quiet days &amp; big views.</p>", highlights: [], maxAltitude: null, grade: "", startsAndEnds: "", groupSize: "", itineraryIntro: "", itinerary: [],
    included: [], excluded: [], departuresIntro: "", information: [],
  },
};

test("the SEO tab previews the result, tidies the address and says when it is taken", async ({ page }) => {
  let saved: Record<string, unknown> = item;
  const sent: Record<string, unknown>[] = [];
  await mockApi(page, { permissions: ["read:package", "update:package", "read:destination", "read:activity"] });
  await page.route(/\/api\/packages\/(admin\/)?p1/, (route) => {
    if (route.request().method() === "PATCH") {
      const body = route.request().postDataJSON() as Record<string, unknown>;
      sent.push(body);
      if (body.slug === "taken") return route.fulfill({ ...api(null, 409), body: JSON.stringify({ status: "error", statusCode: 409, message: "Another package already has this address. Choose a different one.", data: null }) });
      saved = { ...saved, ...body };
    }
    return route.fulfill(api(saved));
  });
  await page.goto("/packages/p1?tab=seo");

  const preview = page.getByRole("figure", { name: "Google preview" });
  // Nothing written yet: what the website falls back to.
  await expect(preview).toContainText("Langtang Trek | Langtang Ri");
  await expect(preview).toContainText("Seven quiet days & big views.");

  await page.getByLabel("SEO title").fill("Langtang Valley Trek 2027");
  await page.getByLabel("SEO description").fill("Glaciers and tea houses.");
  await page.getByLabel("Photo description (alt text)").fill("A yak");
  await expect(preview).toContainText("Langtang Valley Trek 2027 | Langtang Ri");
  await expect(preview).toContainText("Glaciers and tea houses.");
  await expect(page.getByText("24 of about 160 characters.")).toBeVisible();

  const address = page.getByLabel("Page address (slug)");
  await address.fill("");
  await page.getByRole("button", { name: "Save SEO" }).click();
  await expect(page.getByText("The address can’t be empty")).toBeVisible();
  expect(sent).toHaveLength(0);

  await address.fill("taken");
  await page.getByRole("button", { name: "Save SEO" }).click();
  await expect(page.getByText("Another package already has this address.").first()).toBeVisible();

  await address.fill(" Langtang Valley! ");
  await address.blur();
  await expect(address).toHaveValue("langtang-valley");
  await expect(preview).toContainText("packages › langtang-valley");
  await expect(page.getByText("Links to the old address will lead to the new one by themselves.")).toBeVisible();
  await page.getByRole("button", { name: "Save SEO" }).click();
  await expect(page.getByText("SEO saved.")).toBeVisible();
  expect(sent.at(-1)).toEqual({ slug: "langtang-valley", metaTitle: "Langtang Valley Trek 2027", metaDescription: "Glaciers and tea houses.", imageAlt: "A yak" });
  await expect(page.getByRole("button", { name: "SEO", exact: true })).toBeVisible();
});

for (const width of [360, 1440]) {
  test(`the SEO tab fits at ${width}px`, async ({ page }) => {
    await mockApi(page, { permissions: ["read:package", "update:package", "read:destination", "read:activity"] });
    await page.route(/\/api\/packages\/(admin\/)?p1/, (route) => route.fulfill(api({ ...item, slug: "a-very-long-address-".repeat(6) + "end" })));
    await page.setViewportSize({ width, height: 900 });
    await page.goto("/packages/p1?tab=seo");
    const preview = page.getByRole("figure", { name: "Google preview" });
    await preview.scrollIntoViewIfNeeded();
    expect(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)).toBeLessThanOrEqual(0);
    const box = (await preview.boundingBox())!;
    expect(box.x + box.width).toBeLessThanOrEqual(width);
  });
}
