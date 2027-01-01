import { expect, test } from "@playwright/test";
import { api, mockApi } from "./mock-api";

const item = {
  id: "p1", slug: "langtang", name: "Langtang Trek", imageUrl: null, price: 690, durationDays: 7, seasons: ["APR_MAY"], isFeatured: false, mapLocation: null, weather: null, sortOrder: 0, isActive: true,
  metaTitle: null, metaDescription: null, imageAlt: null,
  destinationId: "d1", destination: { slug: "nepal", name: "Nepal" }, activityId: "a1", activity: { slug: "trekking", name: "Trekking" }, route: null, departures: [], groupPrices: [], tripMaps: [], details: null,
};

test("the Weather tab saves a whole place for the home page, or none", async ({ page }) => {
  let saved: Record<string, unknown> = item;
  const sent: unknown[] = [];
  await mockApi(page, { permissions: ["read:package", "update:package", "read:destination", "read:activity"] });
  await page.route(/\/api\/packages\/(admin\/)?p1/, (route) => {
    if (route.request().method() === "PATCH") {
      const body = route.request().postDataJSON() as Record<string, unknown>;
      sent.push(body);
      saved = { ...saved, ...body };
    }
    return route.fulfill(api(saved));
  });
  await page.goto("/packages/p1?tab=weather");
  const save = page.getByRole("button", { name: "Save Weather" });

  await page.getByLabel("Show on the home page").check();
  await page.getByLabel("Coordinates").and(page.locator("#weather-coordinates")).fill("85.5665, 28.2116");
  await save.click();
  await expect(page.getByText("Name the place")).toBeVisible();
  await expect(page.getByText("Latitude comes first, e.g. 28.2116, 85.5665")).toBeVisible();
  await expect(page.getByText("Enter the altitude")).toBeVisible();
  expect(sent).toHaveLength(0);

  await page.locator("#weather-place").fill("Kyanjin Gompa");
  await page.locator("#weather-coordinates").fill("28.2116, 85.5665");
  await page.locator("#weather-elevation").fill("3870");
  await save.click();
  await expect(page.getByText("Weather saved.").first()).toBeVisible();
  expect(sent.at(-1)).toEqual({ weather: { place: "Kyanjin Gompa", latitude: 28.2116, longitude: 85.5665, elevation: 3870, showOnHome: true } });

  await page.getByRole("button", { name: "Remove the weather" }).click();
  await expect(page.locator("#weather-elevation")).toHaveValue("");
  await save.click();
  await expect.poll(() => sent.at(-1)).toEqual({ weather: null });
});
