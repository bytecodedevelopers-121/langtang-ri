import { expect, test } from "@playwright/test";
import { stubCaptcha } from "./stub-captcha";

test.beforeEach(({ page }) => stubCaptcha(page));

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

for (const width of [390, 1440]) {
  test(`the links above the overview lead to each section and mark it, at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.goto("/packages/everest-panorama");
    const links = page.getByRole("navigation", { name: "On this page" });
    await expect(links.getByRole("link")).toHaveText(["Overview", "Itinerary", "Trip Map", "Cost Details", "Dates & Price", "Useful Info"]);
    for (const [label, id] of [["Useful Info", "useful-info"], ["Trip Map", "trip-map"], ["Cost Details", "cost"], ["Dates & Price", "dates"], ["Itinerary", "itinerary"], ["Overview", "overview"]] as const) {
      const link = links.getByRole("link", { name: label });
      await link.click();
      await expect(link).toHaveAttribute("aria-current", "location");
      await expect(link).toBeInViewport({ ratio: 1 });
      // Below the links, not behind them.
      await expect.poll(async () => {
        const [bar, section] = [await links.boundingBox(), await page.locator(`#${id}`).boundingBox()];
        return Math.round(section!.y - bar!.y - bar!.height);
      }).toBeGreaterThanOrEqual(0);
    }
  });
}

test("the site's header makes way for the section links, and comes back above and below them", async ({ page }) => {
  await page.goto("/packages/everest-panorama");
  const header = page.getByRole("banner");
  const links = page.getByRole("navigation", { name: "On this page" });
  await expect(header).toBeInViewport();
  await links.getByRole("link", { name: "Itinerary" }).click();
  await expect(header).not.toBeInViewport();
  await expect.poll(async () => (await links.boundingBox())!.y).toBe(0);

  await page.getByRole("contentinfo").scrollIntoViewIfNeeded();
  await expect(links).not.toBeInViewport();
  await expect(header).toBeInViewport();
  await page.evaluate(() => window.scrollTo(0, 0));
  await expect(header).toBeInViewport();
});

for (const [width, height] of [[1280, 650], [1366, 720], [1440, 900], [1920, 1080]] as const) {
  test(`the whole booking card stays in view on a ${width}×${height} screen`, async ({ page }) => {
    await page.setViewportSize({ width, height });
    await page.goto("/packages/everest-panorama");
    const links = page.getByRole("navigation", { name: "On this page" });
    await links.getByRole("link", { name: "Cost Details" }).click();
    await expect.poll(async () => (await page.locator("#cost").boundingBox())!.y).toBeLessThan(120);
    const [bar, card] = [(await links.boundingBox())!, (await page.locator("#book").boundingBox())!];
    expect(card.y).toBeGreaterThanOrEqual(bar.y + bar.height);
    expect(card.y + card.height).toBeLessThanOrEqual(height);
  });
}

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
  const date = new URL((await departure.getAttribute("href"))!, "http://x").searchParams.get("departure")!;
  await departure.click();
  await expect(page.getByLabel("Group departure")).toBeChecked();
  await expect(page.locator(`input[name="departure"][value="${date}"]`)).toBeChecked();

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
  await expect(page.getByLabel("Full Name")).toHaveAccessibleDescription("Please fill this in.");
  await expect(page.getByText("Please tick this box to continue.")).toBeVisible();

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
  await expect(page.getByText("We are holding 2 seats for you")).toBeVisible();
  expect(sent[1]).toMatchObject({
    packageSlug: "everest-panorama", isGroupDate: true, travelers: 2, promoCode: "LANGTANG5", depositPercent: 10, total: 2327.5,
    fullName: "Test Person", country: "NP", phone: "+977 555 234 5678", acceptsTerms: true,
  });
});

test("a booking whose answer got lost is sent again as the same one", async ({ page }) => {
  const sent: { submissionId: string }[] = [];
  await page.route("**/api/bookings", (route) => {
    sent.push(route.request().postDataJSON());
    if (sent.length === 1) return route.abort();
    return route.fulfill({ status: sent.length === 2 ? 502 : 409, headers: { "Access-Control-Allow-Origin": "*" }, json: { status: "error", message: "This departure is sold out.", data: null } });
  });
  await page.goto("/book/everest-panorama");
  await page.getByLabel("Full Name").fill("Test Person");
  await page.getByLabel("Email Address").fill("test@example.com");
  await page.getByLabel("Country / Nationality").selectOption("NP");
  await page.getByLabel("Phone Number").fill("555 234 5678");
  await page.getByLabel(/I accept/).check();
  const submit = page.getByRole("button", { name: "Place My Booking" });
  for (const message of [/couldn’t save your booking/, /couldn’t save your booking/, "This departure is sold out.", "This departure is sold out."]) {
    const count = sent.length;
    await submit.click();
    await expect.poll(() => sent.length).toBe(count + 1);
    await expect(page.getByText(message)).toBeVisible();
    await expect(submit).toBeEnabled();
  }
  const ids = sent.map(({ submissionId }) => submissionId);
  expect(ids[0]).toMatch(/^[0-9a-f]{32}$/);
  expect(new Set(ids).size).toBe(1);
  // With other details it is another booking.
  await page.getByLabel("Full Name").fill("Someone Else");
  await submit.click();
  await expect.poll(() => sent.length).toBe(5);
  expect(sent[4]!.submissionId).not.toBe(ids[0]);
});

test("a group departure takes no more travelers than it has seats, and a private trip takes none of them", async ({ page }) => {
  const sent: Record<string, unknown>[] = [];
  await page.route("**/api/bookings", (route) => {
    sent.push(route.request().postDataJSON());
    return route.fulfill({ status: 201, headers: { "Access-Control-Allow-Origin": "*" }, json: { status: "success", message: "", data: { reference: "LR-TEST2345" } } });
  });
  await page.goto("/packages/everest-panorama");
  const card = page.getByRole("complementary", { name: "Book this trip" });
  await expect(card.getByText("8 seats left")).toBeVisible();
  await expect(card.getByRole("option", { name: /sold out/ })).toHaveCount(1);
  await card.getByRole("button", { name: /7–10 travelers/ }).click();
  await expect(card.getByRole("status").last()).toHaveText("US$7,717.50");
  await card.getByRole("button", { name: "One traveler more" }).click();
  await expect(card.getByRole("button", { name: "One traveler more" })).toBeDisabled();
  await card.getByRole("link", { name: "Book Now" }).click();

  await expect(page.getByText("You are taking every seat left on this departure.")).toBeVisible();
  await expect(page.getByRole("button", { name: "One traveler more" })).toBeDisabled();
  const departures = page.locator('input[name="departure"]');
  await expect(departures.nth(2)).toBeDisabled();
  const groupDay = await departures.nth(1).inputValue();

  await page.getByLabel("Private trip").check();
  await page.getByRole("button", { name: "One traveler more" }).click();
  await expect(page.getByRole("region", { name: "Your trip" })).toContainText("9 ×");
  await page.getByLabel("Preferred Start Date").fill(groupDay);
  await page.getByRole("button", { name: "Join it instead" }).click();
  await expect(departures.nth(1)).toBeChecked();
  await page.getByLabel("Private trip").check();

  await page.getByLabel("Full Name").fill("Test Person");
  await page.getByLabel("Email Address").fill("test@example.com");
  await page.getByLabel("Country / Nationality").selectOption("NP");
  await page.getByLabel("Phone Number").fill("555 234 5678");
  await page.getByLabel(/I accept/).check();
  await page.getByRole("button", { name: "Place My Booking" }).click();
  await expect(page.getByRole("heading", { name: "Your booking is saved" })).toBeFocused();
  await expect(page.getByText("We are holding")).toHaveCount(0);
  expect(sent).toHaveLength(1);
  expect(sent[0]).toMatchObject({ isGroupDate: false, startDate: groupDay, travelers: 9 });
});

test("a departure that has sold out can't be booked from an old link", async ({ page }) => {
  await page.goto("/book/everest-panorama?departure=2020-01-01");
  await expect(page.getByText("The departure you picked is full or no longer available.")).toBeVisible();
  await expect(page.locator('input[name="departure"]:checked')).toHaveCount(0);
});

test("on a phone, Book Now asks how to travel", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/packages/everest-panorama");
  await page.locator("#dates").scrollIntoViewIfNeeded();
  const bookNow = page.getByRole("button", { name: "Book Now" });
  await bookNow.click();
  const dialog = page.getByRole("dialog", { name: "Book Everest Panorama Trek" });
  await page.keyboard.press("Escape");
  await expect(dialog).toHaveCount(0);
  await bookNow.click();
  await dialog.getByRole("button", { name: /Group departure/ }).click();
  await expect(dialog.getByRole("link")).toHaveCount(3);
  await dialog.getByRole("button", { name: "Back" }).click();
  await dialog.getByRole("link", { name: /Private trip/ }).click();
  await expect(page.getByLabel("Private trip")).toBeChecked();
  await expect(page.getByLabel("Preferred Start Date")).toHaveValue("");
});

test("an unknown package is a 404 on both pages", async ({ page }) => {
  for (const path of ["/packages/nope", "/book/nope"]) expect((await page.goto(path))?.status()).toBe(404);
});

test("tells search engines what the trip is, and describes its photo", async ({ page }) => {
  await page.goto("/packages/everest-panorama");
  const data = (await page.locator('script[type="application/ld+json"]').allTextContents()).map((text) => JSON.parse(text) as Record<string, unknown>);
  const trip = data.find((item) => Array.isArray(item["@type"]) && item["@type"].includes("TouristTrip"));
  expect(trip).toMatchObject({ name: "Everest Panorama Trek", additionalProperty: [{ value: 11, unitText: "days" }], offers: { priceCurrency: "USD" } });
  const description = await page.locator('meta[name="description"]').getAttribute("content");
  expect(description).toBe(trip?.description);
  expect(description).not.toMatch(/[<>]/);
  expect(description!.length).toBeLessThanOrEqual(161);
});

test("an address no page has is a 404, however deep", async ({ page }) => {
  for (const path of ["/old-site/trek.html", "/a/b/c/d"]) expect((await page.goto(path))?.status()).toBe(404);
  await expect(page.getByRole("heading", { name: "This trail isn’t open yet" })).toBeVisible();
});
