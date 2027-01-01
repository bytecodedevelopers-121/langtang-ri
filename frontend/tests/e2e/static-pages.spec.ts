import { expect, test } from "@playwright/test";

const pages: { path: string; title: string; heading?: string }[] = [
  { path: "/managing-director", title: "About Managing Director" },
  { path: "/terms-and-conditions", title: "Terms & Conditions" },
  { path: "/privacy-policy", title: "Privacy Policy" },
  { path: "/travel-insurance", title: "Travel Insurance" },
  { path: "/permits-and-costs", title: "Permits & Costs" },
  { path: "/exclusive-vehicles", title: "Exclusive Vehicles", heading: "Explore Our Exclusive Vehicle Fleet" },
  { path: "/contact", title: "Get In Touch" },
  { path: "/custom-trip", title: "Custom Trip" },
  { path: "/upload-images", title: "Share Your Trek Album" },
];

for (const { path, title, heading = title } of pages) {
  for (const width of [360, 768, 1024, 1440]) {
    test(`${path} loads cleanly at ${width}px, with no sideways scrolling`, async ({ page }) => {
      const problems: string[] = [];
      page.on("pageerror", (error) => problems.push(error.message));
      page.on("console", (message) => message.type() === "error" && problems.push(message.text()));
      page.on("response", (response) => response.status() >= 400 && problems.push(`${response.status()} ${response.url()}`));

      // Not ours to test, and not always reachable.
      await page.route("https://www.google.com/**", (route) => route.fulfill({ contentType: "text/html", body: "Map" }));
      await page.setViewportSize({ width, height: 900 });
      await page.goto(path);
      await expect(page).toHaveTitle(`${title} | Langtang Ri`);
      await expect(page.getByRole("heading", { level: 1, name: heading })).toBeVisible();
      await page.getByRole("contentinfo").scrollIntoViewIfNeeded();
      await page.waitForLoadState("networkidle");

      expect(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)).toBeLessThanOrEqual(0);
      expect(problems).toEqual([]);
    });
  }
}

test("the managing director is introduced from the Our Story menu", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("navigation", { name: "Main" }).getByRole("link", { name: "Our Story" }).hover();
  await page.getByRole("link", { name: "About Managing Director" }).first().click();
  await expect(page).toHaveURL("/managing-director");
  await expect(page.getByRole("img", { name: /Pamfa Dhamala/ })).toBeVisible();
});

test("the terms open from the footer and jump to a section", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("contentinfo").getByRole("link", { name: "Terms & Conditions" }).click();
  await expect(page).toHaveURL("/terms-and-conditions");
  await page.getByRole("navigation", { name: "On this page" }).getByRole("link", { name: "Travel insurance" }).click();
  await expect(page).toHaveURL(/#travel-insurance$/);
  await expect(page.getByRole("heading", { name: "Travel insurance" })).toBeInViewport();
});

test("the privacy policy opens from the footer, and travel insurance from the Travel Guide menu", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("contentinfo").getByRole("link", { name: "Privacy Policy" }).click();
  await expect(page).toHaveURL("/privacy-policy");
  await page.getByRole("navigation", { name: "Main" }).getByRole("link", { name: "Travel Guide" }).hover();
  await page.getByRole("link", { name: "Travel Insurance", exact: true }).first().click();
  await expect(page).toHaveURL("/travel-insurance");
  await page.getByRole("navigation", { name: "On this page" }).getByRole("link", { name: "Final Notes" }).click();
  await expect(page.getByRole("heading", { name: "Final Notes" })).toBeInViewport();
});

test("permit fees open from the Travel Guide menu, and the peaks table scrolls inside itself on a phone", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("navigation", { name: "Main" }).getByRole("link", { name: "Travel Guide" }).hover();
  await page.getByRole("link", { name: "Permits & Costs", exact: true }).first().click();
  await expect(page).toHaveURL("/permits-and-costs");

  await page.setViewportSize({ width: 360, height: 800 });
  const table = page.getByRole("region", { name: "Climbing permit fees by peak and season" });
  await expect(table.getByRole("row")).toHaveCount(28);
  const name = table.getByRole("rowheader", { name: "Mera Peak" });
  await name.scrollIntoViewIfNeeded();
  await table.evaluate((element) => element.scrollTo({ left: 500, behavior: "instant" }));
  expect(await table.evaluate((element) => element.scrollLeft)).toBe(500);
  await expect(name).toBeInViewport({ ratio: 1 });
});

test("a vehicle's photos open full screen, from the one that was pressed", async ({ page }) => {
  await page.goto("/exclusive-vehicles");
  await page.getByRole("button", { name: /^Sedan.*open photo 3 of 4/ }).click();
  const viewer = page.getByRole("dialog", { name: /^Photos: Sedan/ });
  await expect(viewer.getByText("3 of 4")).toBeVisible();
  await page.keyboard.press("ArrowRight");
  await expect(viewer.getByText("4 of 4")).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(viewer).toBeHidden();
  await page.getByRole("button", { name: "View all photos: Tourist Bus" }).click();
  await expect(page.getByRole("dialog", { name: "Photos: Tourist Bus" }).getByText("1 of 4")).toBeVisible();
});
