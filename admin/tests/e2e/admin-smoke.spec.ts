import { expect, test } from "@playwright/test";
import { api, mockApi } from "./mock-api";

test("signs in and reaches the dashboard", async ({ page }) => {
  await mockApi(page, { signedIn: false });
  await page.goto("/login");
  await page.getByLabel("Email address").fill("admin@example.com");
  await page.locator("#password").fill("correct-password");
  await page.getByRole("button", { name: "Sign in" }).click();
  await expect(page).toHaveURL(/\/dashboard$/);
  await expect(page.getByRole("img", { name: "Langtang Ri" })).toBeVisible();
});

test("a wrong password is called that, and nobody is told they are offline", async ({ page }) => {
  await mockApi(page, { signedIn: false });
  await page.route(/\/api\/auth\/login/, (route) => route.fulfill(api(null, 401, "Invalid credentials")));
  await page.goto("/login");
  await page.getByLabel("Email address").fill("admin@example.com");
  await page.locator("#password").fill("wrong-password");
  await page.getByRole("button", { name: "Sign in" }).click();
  await expect(page.getByText("Invalid credentials")).toBeVisible();
  await expect(page.getByText("You are offline")).toHaveCount(0);
});

test("shows only what the user may open", async ({ page }) => {
  await mockApi(page, { permissions: ["read:blog"] });
  await page.goto("/blogs");
  await expect(page.getByRole("heading", { name: "Blogs", exact: true })).toBeVisible();
  await expect(page.getByRole("navigation").getByText("Users", { exact: true })).toHaveCount(0);
  await page.goto("/users");
  await expect(page).toHaveURL(/\/403$/);
});

test("adds an award from the awards tab, and needs a title and image", async ({ page }) => {
  await mockApi(page, { permissions: ["read:document", "create:document", "read:media"] });
  await page.goto("/company-documents");
  await page.getByRole("button", { name: "Awards", exact: true }).click();
  await page.getByRole("button", { name: "+ Add award" }).first().click();
  await expect(page).toHaveURL(/\/company-documents\/create\?type=AWARD$/);
  await expect(page.getByLabel("Show on page")).toHaveValue("AWARD");
  await expect(page.getByText(/cover signatures, personal photos/)).toBeVisible();
  await page.getByRole("button", { name: "Add", exact: true }).click();
  await expect(page.getByText("Title is required")).toBeVisible();
  await expect(page.getByText("Add an image")).toBeVisible();
});

test("adds a team member, sending an empty bio and photo as null", async ({ page }) => {
  await mockApi(page, { permissions: ["read:team", "create:team"] });
  await page.goto("/team-members");
  await page.getByRole("button", { name: "+ Add team member" }).first().click();
  await page.getByRole("button", { name: "Add", exact: true }).click();
  await expect(page.getByText("Name is required")).toBeVisible();
  await page.locator('input[name="name"]').fill("Test Guide");
  await page.locator('input[name="position"]').fill("Trekking Guide");
  const request = page.waitForRequest((r) => r.method() === "POST" && r.url().endsWith("/team-members"));
  await page.getByRole("button", { name: "Add", exact: true }).click();
  expect((await request).postDataJSON()).toEqual({ name: "Test Guide", position: "Trekking Guide", bio: null, photoUrl: null, isActive: true });
  await expect(page).toHaveURL(/\/team-members$/);
});

test("adds a testimonial with a review or a video, but not empty", async ({ page }) => {
  await mockApi(page, { permissions: ["read:testimonial", "create:testimonial", "read:package"] });
  await page.route(/\/api\/packages\/admin\/all/, (route) =>
    route.fulfill({ json: { status: "success", statusCode: 200, message: "", data: { items: [{ id: "p1", slug: "langtang", name: "Langtang Trek", isActive: true }], meta: { total: 1, page: 1, perPage: 100, totalPages: 1 } } } }),
  );
  await page.goto("/testimonials");
  await page.getByRole("button", { name: "+ Add testimonial" }).first().click();
  await page.locator('input[name="name"]').fill("Test Trekker");
  await page.getByRole("button", { name: "Add", exact: true }).click();
  await expect(page.getByText("Add a written review, a video link, or both")).toBeVisible();
  await page.locator('input[name="videoUrl"]').fill("https://youtu.be/M7lc1UVf-VE");
  await page.getByLabel("Stars given").selectOption("4");
  await page.getByLabel("Package").selectOption("Langtang Trek");
  const request = page.waitForRequest((r) => r.method() === "POST" && r.url().endsWith("/testimonials"));
  await page.getByRole("button", { name: "Add", exact: true }).click();
  expect((await request).postDataJSON()).toMatchObject({ name: "Test Trekker", role: "Traveller", quote: null, rating: 4, packageId: "p1", videoUrl: "https://youtu.be/M7lc1UVf-VE" });
});

test("adds a destination", async ({ page }) => {
  await mockApi(page, { permissions: ["read:destination", "create:destination"] });
  await page.goto("/destinations");
  await page.getByRole("button", { name: "+ Add destination" }).first().click();
  await page.getByRole("button", { name: "Add", exact: true }).click();
  await expect(page.getByText("Name is required")).toBeVisible();
  await page.locator('input[name="name"]').fill("India");
  const request = page.waitForRequest((r) => r.method() === "POST" && r.url().endsWith("/destinations"));
  await page.getByRole("button", { name: "Add", exact: true }).click();
  expect((await request).postDataJSON()).toEqual({ name: "India", tagline: null, imageUrl: null, isActive: true });
});

test("adds a package", async ({ page }) => {
  await mockApi(page, { permissions: ["read:package", "create:package", "read:destination", "read:activity"] });
  const option = (id: string, name: string) => ({
    json: { status: "success", statusCode: 200, message: "", data: { items: [{ id, slug: id, name, isActive: true }], meta: { total: 1, page: 1, perPage: 100, totalPages: 1 } } },
  });
  await page.route(/\/destinations\/admin\/all/, (route) => route.fulfill(option("d1", "Nepal")));
  await page.route(/\/activities\/admin\/all/, (route) => route.fulfill(option("a1", "Trekking")));
  await page.goto("/packages");
  await page.getByRole("button", { name: "+ Add package" }).first().click();
  await page.getByRole("button", { name: "Add", exact: true }).click();
  for (const message of ["Name is required", "Enter a price", "Choose a destination", "Choose an activity", "Choose at least one"]) {
    await expect(page.getByRole("paragraph").filter({ hasText: message })).toBeVisible();
  }
  await page.locator("#name").fill("Langtang Valley Trek");
  await page.locator("#price").fill("690.5");
  await page.locator("#durationDays").fill("7");
  await page.locator("#destinationId").selectOption({ label: "Nepal" });
  await page.locator("#activityId").selectOption({ label: "Trekking" });
  await page.getByLabel("Apr-May").check();
  await page.getByRole("textbox", { name: "Overview" }).fill("Seven quiet days.");
  const request = page.waitForRequest((r) => r.method() === "POST" && r.url().endsWith("/packages"));
  await page.getByRole("button", { name: "Add", exact: true }).click();
  expect((await request).postDataJSON()).toEqual({
    name: "Langtang Valley Trek", imageUrl: null, price: 690.5, durationDays: 7, destinationId: "d1", activityId: "a1",
    seasons: ["APR_MAY"], mapLocation: null, isFeatured: false, isActive: false, overview: "<p>Seven quiet days.</p>",
  });
});

test("places a package on the map of Nepal", async ({ page }) => {
  await mockApi(page, { permissions: ["read:package", "update:package", "read:destination", "read:activity"] });
  const item = {
    id: "p1", slug: "abc", name: "Annapurna Base Camp Trek", imageUrl: null, price: 890, durationDays: 10, seasons: ["APR_MAY"], isFeatured: false, sortOrder: 0, isActive: true,
    destinationId: "d1", destination: { slug: "nepal", name: "Nepal" }, activityId: "a1", activity: { slug: "trekking", name: "Trekking" },
    mapLocation: null, details: null, route: null, departures: [], groupPrices: [], tripMaps: [],
  };
  await page.route(/\/api\/packages\/(admin\/)?p1/, (route) => route.fulfill(api(item)));
  const save = page.getByRole("button", { name: "Save Changes" });
  const saved = async () => {
    const request = page.waitForRequest((r) => r.method() === "PATCH" && r.url().endsWith("/packages/p1"));
    await save.click();
    return (await request).postDataJSON().mapLocation;
  };
  await page.goto("/packages/p1");
  const coordinates = page.locator("#mapCoordinates");
  const region = page.locator("#mapRegion");
  const map = page.getByTestId("nepal-map");
  const pin = map.getByRole("button", { name: /^Pin/ });

  // Clicking Langtang on the map fills in both fields. Clicking outside Nepal does nothing.
  const box = (await map.boundingBox())!;
  await map.click({ position: { x: box.width * 0.02, y: box.height * 0.9 } });
  await expect(pin).toHaveCount(0);
  await map.click({ position: { x: box.width * 0.675, y: box.height * 0.555 } });
  await expect(region).toHaveValue("langtang");
  await expect(coordinates).toHaveValue(/^2[78]\.\d+, 85\.\d+$/);

  // Dragging moves it into the next region.
  await pin.hover();
  const now = (await map.boundingBox())!; // The page may have scrolled.
  await page.mouse.down();
  await page.mouse.move(now.x + now.width * 0.48, now.y + now.height * 0.5, { steps: 5 });
  await page.mouse.up();
  await expect(region).toHaveValue("annapurna");

  // A region chosen by hand stays, even when the pin moves.
  await coordinates.fill("28.4001, 83.6900");
  await expect(region).toHaveValue("annapurna");
  // In a district without a region there is nothing to fill in.
  await coordinates.fill("27.7270, 83.5554");
  await expect(region).toHaveValue("");
  await region.selectOption({ label: "Lumbini" });
  await pin.press("ArrowUp");
  await expect(coordinates).not.toHaveValue("27.7270, 83.5554");
  await expect(region).toHaveValue("lumbini");
  await region.selectOption({ label: "Annapurna" });

  await coordinates.fill("83.8780, 28.5300");
  await save.click();
  await expect(page.getByText("This is outside Nepal.")).toBeVisible();
  await coordinates.fill("28.5300, 83.8780");
  expect(await saved()).toEqual({ region: "annapurna", latitude: 28.53, longitude: 83.878 });

  await page.getByRole("button", { name: "Take off the map" }).click();
  expect(await saved()).toBeNull();

  // Typed one key at a time, it passes through half-finished numbers that are places too.
  await coordinates.pressSequentially("28.2100, 85.5450");
  await expect(region).toHaveValue("langtang");
});

test("gives a package an itinerary, a route map and dates", async ({ page }) => {
  await mockApi(page, { permissions: ["read:package", "update:package", "read:destination", "read:activity"] });
  const item = {
    id: "p1", slug: "langtang", name: "Langtang Trek", imageUrl: null, price: 690, durationDays: 7, seasons: ["APR_MAY"], isFeatured: false, sortOrder: 0, isActive: true,
    destinationId: "d1", destination: { slug: "nepal", name: "Nepal" }, activityId: "a1", activity: { slug: "trekking", name: "Trekking" },
    details: null, route: null, departures: [], groupPrices: [], tripMaps: [],
  };
  await page.route(/\/api\/packages\/(admin\/)?p1/, (route) => route.fulfill(api(item)));
  const saved = async (part: string, button: string) => {
    const request = page.waitForRequest((r) => ["PUT", "PATCH"].includes(r.method()) && r.url().endsWith(`/packages/p1/${part}`));
    await page.getByRole("button", { name: button }).click();
    return (await request).postDataJSON();
  };
  await page.goto("/packages/p1");
  const todo = page.getByRole("region", { name: "Still to do" });
  await expect(todo).toContainText("0 of 6 parts ready");
  await todo.getByRole("button", { name: "Overview" }).click();

  await page.getByRole("textbox", { name: "Trip highlights" }).click();
  await page.keyboard.type("Kyanjin Gompa");
  await page.keyboard.press("Enter");
  await page.keyboard.press("Enter");
  await page.keyboard.type(" Glaciers ");
  expect(await saved("details", "Save Overview")).toMatchObject({ highlights: ["Kyanjin Gompa", "Glaciers"], maxAltitude: null });
  await page.getByRole("button", { name: "Itinerary", exact: true }).click();
  await page.getByRole("button", { name: "+ Add Day" }).click();
  await page.getByRole("button", { name: "+ Add Day" }).click();
  await page.locator("#itinerary-0-title").fill("Trek");
  await page.locator("#itinerary-1-title").fill("Drive");
  await page.getByRole("button", { name: "Move up" }).last().click();
  const details = await saved("details", "Save Itinerary");
  expect(details).toMatchObject({ itinerary: [{ title: "Drive", maxAltitude: null }, { title: "Trek" }] });
  // The other tabs save their own parts.
  expect(details).not.toHaveProperty("highlights");

  await page.getByRole("button", { name: "Maps & weather" }).click();
  await page.getByRole("button", { name: "Route map", exact: true }).click();
  for (const [index, name] of ["Syabrubesi", "Kyanjin"].entries()) {
    await page.getByRole("button", { name: "+ Add Stop" }).click();
    await page.locator(`#stop-${index}-name`).fill(name);
    await page.locator(`#stop-${index}-altitude`).fill("1500");
  }
  const map = page.getByTestId("route-map");
  const box = (await map.boundingBox())!;
  await map.click({ position: { x: box.width / 2, y: box.height / 4 } });
  await page.getByRole("button", { name: "Stop 1: Syabrubesi" }).press("ArrowDown");
  const route = await saved("route", "Save Route Map");
  expect(route.stops[0]).toMatchObject({ name: "Syabrubesi", day: 1, x: 10, y: 61, stay: { photos: [], amenities: [] } });
  expect(route.stops[1].x).toBeCloseTo(50, 0);
  expect(route.stops[1].y).toBeCloseTo(25, 0);

  await page.getByRole("button", { name: "Prices & dates" }).click();
  await page.getByRole("button", { name: "Departures", exact: true }).click();
  const add = page.getByRole("button", { name: "Add departure" });
  const dialog = page.getByRole("dialog");
  await add.click();
  await dialog.getByLabel("Start date").fill("2099-04-10");
  await expect(dialog).toContainText("Ends 16 Apr 2099");
  await dialog.getByRole("button", { name: "Add departure" }).click();
  await add.click();
  await dialog.getByLabel("Start date").fill("2099-04-10");
  await dialog.getByRole("button", { name: "Add departure" }).click();
  await expect(dialog.getByText("This date is already in the list")).toBeVisible();
  await dialog.getByLabel("Start date").fill("2099-04-20");
  await dialog.getByLabel("Own price").fill("650.5");
  await dialog.getByRole("button", { name: "Add departure" }).click();
  await expect(page.getByRole("row")).toHaveCount(3);
  expect(await saved("departures", "Save Departures")).toEqual({
    departuresIntro: "",
    departures: [{ startDate: "2099-04-10", price: null, spotsLeft: 10, savedSpotsLeft: 10 }, { startDate: "2099-04-20", price: 650.5, spotsLeft: 10, savedSpotsLeft: 10 }],
  });
});
