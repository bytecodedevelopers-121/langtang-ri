import { expect, test } from "@playwright/test";

for (const width of [360, 768, 1280, 1440]) {
  test(`loads cleanly at ${width}px, with no sideways scrolling`, async ({ page }) => {
    const problems: string[] = [];
    page.on("pageerror", (error) => problems.push(error.message));
    page.on("console", (message) => message.type() === "error" && problems.push(message.text()));
    page.on("response", (response) => response.status() >= 400 && problems.push(`${response.status()} ${response.url()}`));

    await page.setViewportSize({ width, height: 900 });
    await page.goto("/");
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("Where Every Step Earns The View");
    for (const section of await page.locator("main > section").all()) await section.scrollIntoViewIfNeeded();
    await page.waitForLoadState("networkidle");

    expect(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)).toBeLessThanOrEqual(0);
    expect(problems).toEqual([]);
  });
}

test.beforeEach(async ({ page }, info) => {
  if (!info.title.startsWith("loads")) await page.goto("/");
});

test("the weather scrolls with its buttons", async ({ page }) => {
  const list = page.getByRole("list", { name: "Current weather by place" });
  test.skip((await list.count()) === 0, "The weather service can't be reached");
  await list.scrollIntoViewIfNeeded();
  await expect(page.getByRole("button", { name: "Previous places" })).toBeDisabled();
  await page.getByRole("button", { name: "More places" }).click();
  await expect.poll(() => list.evaluate((element) => element.scrollLeft)).toBeGreaterThan(0);
  await expect(page.getByRole("button", { name: "Previous places" })).toBeEnabled();
});

test("names a region on the map when it is hovered, and opens it on a quick click", async ({ page }) => {
  const map = page.getByRole("group", { name: "Trekking regions of Nepal" });
  const region = map.getByRole("button", { name: "Everest", exact: true });
  await region.hover();
  await expect(page.locator("[data-map-tooltip=shown]")).toContainText("Everest");
  await page.mouse.move(0, 0);
  await region.click();
  await expect(page.getByRole("button", { name: "All regions" })).toBeFocused();
  const trek = page.locator("main > section").first().getByRole("link", { name: /Everest Base Camp Trek/ });
  await expect(trek).toHaveAttribute("href", "/packages/everest-base-camp");
  await trek.click({ trial: true });
  await page.keyboard.press("Escape");
  await expect(page.getByRole("button", { name: "All regions" })).toHaveCount(0);
  await expect(region).toBeFocused();
});

for (const [width, height] of [[375, 800], [768, 1024], [1280, 720], [1920, 1080]] as const) {
  test(`the hero fills a ${width}×${height} screen`, async ({ page }) => {
    await page.setViewportSize({ width, height });
    expect(await page.locator("main > section").first().boundingBox()).toMatchObject({ y: 0, height });
  });
}

for (const from of ["top", "bottom"] as const) {
  test(`going home from the ${from} of another page shows the hero`, async ({ page }) => {
    await page.goto("/about");
    const links = page.locator('a[href="/"]').filter({ visible: true });
    await (from === "top" ? links.first() : links.last()).click();
    await expect(page).toHaveURL("/");
    await expect(page.getByRole("group", { name: "Trekking regions of Nepal" })).toBeVisible();
    // Long enough for a smooth scroll to have moved it.
    await page.waitForTimeout(800);
    expect(await page.evaluate(() => window.scrollY)).toBe(0);
  });
}

test("opens a package on the hero itself, and goes back one step at a time", async ({ page }) => {
  const hero = page.locator("main > section").first();
  await hero.getByRole("button", { name: "Everest", exact: true }).click();
  const trek = hero.getByRole("link", { name: /Everest Base Camp Trek/ }).filter({ visible: true });
  await trek.click();
  const opened = hero.getByRole("group", { name: /Everest Base Camp Trek/ });
  await expect(opened.getByRole("group", { name: "Route map" })).toBeVisible();
  await expect(opened.getByText("Duration")).toHaveCount(0);
  await expect(opened.getByRole("link", { name: "View Details" })).toHaveAttribute("href", "/packages/everest-base-camp");
  await expect(opened.getByRole("button", { name: "Back to Everest" })).toBeFocused();
  await expect(page).toHaveURL("/");
  await page.keyboard.press("Escape");
  await expect(opened).toHaveCount(0);
  await expect(trek).toBeFocused();
  await page.keyboard.press("Escape");
  await expect(page.getByRole("button", { name: "All regions" })).toHaveCount(0);
});

for (const width of [375, 768, 1440]) {
  test(`an opened package fits at ${width}px, also when motion is reduced`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.setViewportSize({ width, height: 800 });
    await page.reload();
    const hero = page.locator("main > section").first();
    const height = (await hero.boundingBox())?.height;
    await hero.locator(width < 1024 ? "button[data-region=langtang]" : "path[data-region=langtang]").click();
    await hero.getByRole("link", { name: /Langtang Valley Trek/ }).filter({ visible: true }).click();
    // Fully inside the hero, which hides what sticks out.
    const details = hero.getByRole("link", { name: "View Details" });
    await details.click({ trial: true });
    expect(await hero.evaluate((element) => element.getAnimations({ subtree: true }).length)).toBe(0);
    expect(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)).toBeLessThanOrEqual(0);
    await hero.getByRole("button", { name: "Back to Langtang" }).click();
    await expect(details).toHaveCount(0);
    expect((await hero.boundingBox())?.height).toBe(height);
  });
}

test("opens and closes regions at once when motion is reduced", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.reload();
  const hero = page.locator("main > section").first();
  expect(await hero.evaluate((element) => element.getAnimations({ subtree: true }).length)).toBe(0);
  await hero.locator("path[data-region=langtang]").click();
  await hero.getByRole("link", { name: /Langtang Valley Trek/ }).filter({ visible: true }).click({ trial: true });
  await hero.getByRole("button", { name: "All regions" }).click();
  await expect(hero.locator("path[data-region=langtang]")).toBeFocused();
});

test("opens a region with the keyboard, and says when it has no packages", async ({ page }) => {
  await page.getByRole("group", { name: "Trekking regions of Nepal" }).getByRole("button", { name: "Makalu" }).press("Enter");
  await expect(page.getByRole("link", { name: "No packages here yet. See all packages" })).toHaveAttribute("href", "/packages");
});

test("shows the other districts, but they can't be opened", async ({ page }) => {
  const map = page.getByRole("group", { name: "Trekking regions of Nepal" });
  await expect(map.getByRole("button")).toHaveCount(17);
  for (const name of ["Manaslu", "Rara & Jumla", "Kathmandu Valley", "Dhaulagiri & Dhorpatan"]) await expect(map.getByRole("button", { name, exact: true })).toBeVisible();
  // Dang, in the west.
  const box = (await map.boundingBox())!;
  await page.mouse.click(box.x + box.width * 0.26, box.y + box.height * 0.6);
  await expect(page.locator("[data-map-tooltip=shown]")).toHaveCount(0);
  await expect(page.getByRole("button", { name: "All regions" })).toHaveCount(0);
});

test("lists regions and their treks below the map on a phone", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 800 });
  const hero = page.locator("main > section").first();
  const height = (await hero.boundingBox())?.height;
  await hero.getByRole("button", { name: /^Langtang \d/ }).click();
  await expect(hero.getByRole("link", { name: /Langtang Valley Trek/ })).toBeVisible();
  expect((await hero.boundingBox())?.height).toBe(height);
  await hero.getByRole("button", { name: "All regions" }).click();
  await expect(hero.getByRole("button", { name: /^Langtang \d/ })).toBeFocused();
});

test("brings a side destination to the centre", async ({ page }) => {
  const carousel = page.getByRole("group", { name: "Top destinations" });
  await expect(carousel.getByRole("link", { name: "View all trips in Nepal" })).toBeVisible();
  await carousel.getByRole("button", { name: "Show Tibet" }).click({ position: { x: 330, y: 200 } });
  await carousel.getByRole("link", { name: "View all trips in Tibet" }).click({ trial: true });
  await expect(carousel.getByRole("button", { name: "Show Nepal" })).toBeAttached();
});

test("filters treks by season and scrolls them", async ({ page }) => {
  const section = page.locator("#seasons");
  await expect(section.getByRole("button", { name: "Previous treks" })).toBeDisabled();
  await section.getByRole("button", { name: "Next treks" }).click();
  await expect(section.getByRole("button", { name: "Previous treks" })).toBeEnabled();

  await section.getByRole("button", { name: "Jun-Aug" }).click();
  await expect(section.getByRole("heading", { name: "Upper Mustang Trek" })).toBeVisible();
  await expect(section.getByRole("heading", { name: "Everest Base Camp Trek" })).toHaveCount(0);
  await expect(section.getByRole("button", { name: "Previous treks" })).toBeDisabled();
});

test("changes the departure month and offers no booking for sold-out dates", async ({ page }) => {
  const section = page.locator("#departures");
  const month = section.getByLabel("Departure month");
  const before = await section.locator("tbody").innerText();
  await month.selectOption({ index: 1 });
  await expect(section.locator("tbody")).not.toHaveText(before);
  const soldOut = section.getByRole("row", { name: /Sold Out/ });
  await expect(soldOut).toHaveCount(1);
  await expect(soldOut.getByRole("link")).toHaveCount(0);
});

test("opens an album, steps through it and closes with Escape", async ({ page }) => {
  await page.getByRole("button", { name: /photos from Everest Panorama Trek/ }).click();
  const viewer = page.getByRole("dialog", { name: /Everest Panorama Trek/ });
  await expect(viewer.getByText("1 of 5")).toBeVisible();
  await page.keyboard.press("ArrowRight");
  await expect(viewer.getByText("2 of 5")).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(viewer).toHaveCount(0);
});

test("keeps one FAQ answer open at a time", async ({ page }) => {
  await page.getByText("Is it safe to trek in Nepal?").click();
  await expect(page.getByText("Thousands of people trek here")).toBeVisible();
  await expect(page.getByText("The most popular trekking seasons")).toBeHidden();
});

test("opens the menu on a phone and closes it after choosing a link", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 800 });
  await page.getByRole("button", { name: "Open menu" }).click();
  const menu = page.getByRole("dialog", { name: "Menu" });
  await menu.getByText("Travel Guide").click();
  await menu.getByRole("link", { name: "FAQs" }).click();
  await expect(menu).toBeHidden();
  await expect(page.locator("#faq")).toBeInViewport();
});

test("pages that are not built yet show a clear message and a 404", async ({ page }) => {
  const response = await page.goto("/search");
  expect(response?.status()).toBe(404);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("This trail isn’t open yet");
});

test("refuses cache refreshes without the secret", async ({ request }) => {
  expect((await request.post("/api/revalidate", { data: { tags: ["blogs"] } })).status()).toBe(401);
});

test("clouds part when the closing banner is reached, and stay away", async ({ page }) => {
  await page.goto("/");
  const banner = page.locator("[data-clouds]");
  await expect(banner).toHaveAttribute("data-clouds", "covered");
  const heading = page.getByRole("heading", { name: "Your Route Is Waiting To Be Stamped." });
  await heading.scrollIntoViewIfNeeded();
  await banner.evaluate((element) => element.scrollIntoView({ block: "center", behavior: "instant" }));
  await expect(banner).toHaveAttribute("data-clouds", "parting");
  await expect(heading.locator("..")).toHaveCSS("opacity", "1");
  await page.evaluate(() => window.scrollTo({ top: 0, behavior: "instant" }));
  await expect(banner).toHaveAttribute("data-clouds", "parting");
  await banner.getByRole("link", { name: "View All Packages" }).click();
  await expect(page).toHaveURL("/packages");
  // The banner belongs to the home page only.
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  await expect(banner).toHaveCount(0);
});

test("the closing banner has no clouds over it with reduced motion", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  await page.waitForLoadState("networkidle");
  await expect(page.locator("[data-clouds]")).toHaveAttribute("data-clouds", "clear");
});

test("drafts stay private, and only the admin may show this site in a frame", async ({ page, request }) => {
  // The last one is 401 when an API is running, and 502 when none is.
  for (const [address, statuses] of [["/api/preview", [400]], ["/api/preview?page=//evil.test&token=x", [400]], ["/api/preview?page=home&token=x", [401, 502]]] as [string, number[]][]) {
    const response = await request.get(address, { maxRedirects: 0 });
    expect(statuses, address).toContain(response.status());
    expect(response.headers()["set-cookie"]).toBeUndefined();
  }
  expect((await request.get("/")).headers()["content-security-policy"]).toBe("frame-ancestors 'self' http://localhost:5173");
  await page.goto("/");
  await expect(page.locator("[data-cms-section]")).toHaveCount(0);
  await expect(page.getByText("Leave preview")).toHaveCount(0);
});
