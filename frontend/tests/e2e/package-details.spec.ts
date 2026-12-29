import { expect, test } from "@playwright/test";

for (const path of ["/packages/everest-panorama", "/book/everest-panorama"]) {
  for (const width of [360, 768, 1024, 1440]) {
    test(`${path} loads cleanly at ${width}px, with no sideways scrolling`, async ({ page }) => {
      const problems: string[] = [];
      page.on("pageerror", (error) => problems.push(error.message));
      page.on("console", (message) => message.type() === "error" && problems.push(message.text()));
      page.on("response", (response) => response.status() >= 400 && problems.push(`${response.status()} ${response.url()}`));

      await page.setViewportSize({ width, height: 900 });
      await page.goto(path);
      await expect(page.getByRole("heading", { level: 1 })).toContainText("Everest Panorama Trek");
      await page.getByRole("contentinfo").scrollIntoViewIfNeeded();
      await page.waitForLoadState("networkidle");

      expect(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)).toBeLessThanOrEqual(0);
      expect(problems).toEqual([]);
    });
  }
}

test("choosing a stop on the route map shows its stay", async ({ page }) => {
  await page.goto("/packages/everest-panorama");
  await expect(page.getByRole("heading", { name: "Panorama Alpine Hostel" })).toBeVisible();
  await page.getByRole("group", { name: "Route map" }).getByRole("button", { name: /Tengboche/ }).click();
  await expect(page.getByRole("heading", { name: "Monastery View Lodge" })).toBeVisible();
  await page.getByRole("button", { name: "Next photo" }).click();
  await expect(page.getByText("On the Trail", { exact: true })).toBeVisible();
});

test("opens and closes the itinerary, and moves between tabs with the arrow keys", async ({ page }) => {
  await page.goto("/packages/everest-panorama");
  const lastDay = page.getByText("Private transfer to the airport for your flight home.");
  await expect(lastDay).toBeHidden();
  await page.getByRole("button", { name: "Expand All" }).click();
  await expect(lastDay).toBeVisible();
  await page.getByRole("button", { name: "Collapse All" }).click();
  await expect(lastDay).toBeHidden();

  await page.getByRole("tab", { name: "Best Time" }).press("ArrowRight");
  await expect(page.getByRole("tab", { name: "Food & Lodging" })).toBeFocused();
  await expect(page.getByRole("tabpanel")).toContainText("tea houses");
});

test("shows the reviews one at a time below the useful information, with a link to the rest", async ({ page }) => {
  await page.goto("/packages/everest-panorama");
  const reviews = page.locator("section").filter({ has: page.getByRole("heading", { name: "Traveler Reviews" }) });
  const information = await page.getByRole("heading", { name: "Useful Information" }).boundingBox();
  expect((await reviews.boundingBox())!.y).toBeGreaterThan(information!.y);
  await expect(reviews).toContainText("5.0 average from 3 reviews");
  const slide = (position: string) => reviews.getByRole("group", { name: position });
  await expect(slide("1 of 3")).toContainText("Angelina Rose");
  await reviews.getByRole("button", { name: "Next review" }).click();
  await expect(slide("2 of 3")).toContainText("Andrew Simon");
  await page.keyboard.press("ArrowLeft");
  await page.keyboard.press("ArrowLeft");
  await expect(slide("3 of 3")).toContainText("Maria Doe");
  await reviews.getByRole("link", { name: "Read all traveler reviews" }).click();
  await expect(page).toHaveURL(/\/testimonials$/);
});

test("opens the trip map full screen", async ({ page }) => {
  await page.goto("/packages/everest-panorama");
  await page.getByRole("button", { name: /View map/ }).click();
  const viewer = page.getByRole("dialog", { name: "Trip maps" });
  await expect(viewer).toContainText("Sample trip map");
  await page.keyboard.press("Escape");
  await expect(viewer).toHaveCount(0);
});

test("takes the number of travelers from the address", async ({ page }) => {
  await page.goto("/book/everest-panorama?travelers=4");
  await expect(page.getByRole("region", { name: "Your trip" })).toContainText("4 ×");
});

test("carries the departure date into the booking and works out the price", async ({ page }) => {
  await page.route("**/api/booking-options/promo-code", (route) =>
    route.fulfill({ status: 404, headers: { "Access-Control-Allow-Origin": "*" }, json: { status: "error", message: "That code isn’t valid.", data: null } }),
  );
  await page.goto("/packages/everest-panorama");
  const departure = page.locator("#dates").getByRole("link", { name: /Book Now/ }).nth(1);
  const date = new URL((await departure.getAttribute("href"))!, "http://x").searchParams.get("date")!;
  await departure.click();
  await expect(page.getByLabel("Preferred Start Date")).toHaveValue(date);

  const trip = page.getByRole("region", { name: "Your trip" });
  await expect(trip).toContainText("Due to ConfirmUS$255");
  await page.getByLabel(/20% Deposit Payment/).check();
  await expect(trip).toContainText("Due to ConfirmUS$510");
  await page.getByLabel(/Dedicated Personal Porter/).check();
  await expect(trip).toContainText("Total Trip PriceUS$2,630");
  await page.getByLabel("Have a Promo or Coupon Code?").fill("nope");
  await page.getByRole("button", { name: "Apply Code" }).click();
  await expect(page.getByText("That code isn’t valid.")).toBeVisible();
  await page.getByLabel(/Full Payment/).check();
  await expect(trip.getByText("Balance Due in Kathmandu")).toHaveCount(0);
});

test("needs the required details, explains a refusal, then saves the booking", async ({ page }) => {
  const sent: Record<string, unknown>[] = [];
  await page.route("**/api/bookings", async (route) => {
    sent.push(route.request().postDataJSON());
    const headers = { "Access-Control-Allow-Origin": "*" };
    if (sent.length === 1) await route.fulfill({ status: 409, headers, json: { status: "error", message: "This departure is sold out.", data: null } });
    else await route.fulfill({ status: 201, headers, json: { status: "success", message: "", data: { reference: "LR-TEST2345" } } });
  });
  await page.route("**/api/booking-options/promo-code", (route) =>
    route.fulfill({ headers: { "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Headers": "*" }, json: { status: "success", message: "", data: { code: "LANGTANG5", percent: 5 } } }),
  );
  await page.goto("/book/everest-panorama");
  const submit = page.getByRole("button", { name: "Place My Booking" });
  await submit.click();
  await expect(page.getByLabel("Full Name")).toBeFocused();
  expect(sent).toHaveLength(0);

  await page.getByLabel("Full Name").fill("Test Person");
  await page.getByLabel("Email Address").fill("test@example.com");
  await page.getByLabel("Country / Nationality").selectOption("NP");
  await expect(page.getByLabel("Phone country code")).toHaveValue("NP");
  await page.getByLabel("Phone Number").fill("555 234 5678");
  await page.getByLabel("Have a Promo or Coupon Code?").fill("langtang5");
  await page.getByRole("button", { name: "Apply Code" }).click();
  await expect(page.getByText("5% discount applied.")).toBeVisible();
  await page.getByLabel(/I accept/).check();
  await submit.click();
  await expect(page.getByText("This departure is sold out.")).toBeVisible();
  await expect(page.getByLabel("Full Name")).toHaveValue("Test Person");

  await submit.click();
  await expect(page.getByRole("heading", { name: "Your booking is saved" })).toBeFocused();
  await expect(page.getByText("LR-TEST2345")).toBeVisible();
  expect(sent[1]).toMatchObject({
    packageSlug: "everest-panorama", travelers: 2, promoCode: "LANGTANG5", depositPercent: 10, total: 2327.5,
    fullName: "Test Person", country: "NP", phone: "+977 555 234 5678", acceptsTerms: true,
  });
});

test("an unknown package is a 404 on both pages", async ({ page }) => {
  for (const path of ["/packages/nope", "/book/nope"]) expect((await page.goto(path))?.status()).toBe(404);
});
