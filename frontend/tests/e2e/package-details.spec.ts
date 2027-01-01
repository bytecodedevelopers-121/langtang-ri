import { expect, test, type Locator } from "@playwright/test";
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
  await expect(page.getByRole("region", { name: /Monastery View Lodge/ }).getByText("On the Trail", { exact: true })).toBeVisible();
});

test("opens and closes the itinerary, and moves between tabs with the arrow keys", async ({ page }) => {
  await page.goto("/packages/everest-panorama");
  const lastDay = page.getByText("Private transfer to the airport for your flight home.");
  await expect(lastDay).toBeHidden();
  const itinerary = page.locator("#itinerary");
  await itinerary.getByRole("button", { name: "Expand All" }).click();
  await expect(lastDay).toBeVisible();
  await itinerary.getByRole("button", { name: "Collapse All" }).click();
  await expect(lastDay).toBeHidden();

  await page.getByRole("tab", { name: "Best Time" }).press("ArrowRight");
  await expect(page.getByRole("tab", { name: "Food & Lodging" })).toBeFocused();
  await expect(page.getByRole("tabpanel", { name: "Food & Lodging" })).toContainText("tea houses");
});

test("shows every day in a table and a chart, and trips to add", async ({ page }) => {
  await page.goto("/packages/everest-panorama");
  const glance = page.locator("#at-a-glance");
  await expect(glance.getByRole("row")).toHaveCount(12);
  await expect(glance.getByRole("row").nth(8)).toContainText("Tengboche to Monjo");
  const chart = glance.getByRole("img", { name: "The highest point is 3,860m, on day 7." });
  await chart.hover();
  await expect(chart.getByText("Day 6: 3,790m")).toBeVisible();
  await expect(chart.getByText("Day 5: 3,800m")).toBeHidden();
  await expect(page.getByRole("definition").filter({ hasText: "Licensed trekking guide" })).toBeVisible();

  // The package's own paid add-ons, with what each price is for.
  await expect(page.locator("#extras").getByRole("listitem")).toContainText([/Porter.*US\$180\/ booking/, /Helicopter.*US\$350\/ person/, /Extra Night.*US\$130\/ room/]);
  const trips = page.locator("#add-ons");
  await expect(trips.getByRole("heading", { name: "Add-On Trekking Packages in Nepal" })).toBeVisible();
  // Right above the questions.
  await expect(page.locator("#add-ons + #faqs")).toHaveCount(1);
  await expect(trips.getByRole("heading", { level: 3 })).toHaveText(["Chitwan Jungle Safari", "Kathmandu Valley Ride"]);
  const safari = trips.getByRole("listitem").first();
  await expect(safari).toContainText("Rhinos, crocodiles and Tharu villages");
  await expect(safari).toContainText(/\d+ Days?/);
  // The whole card leads to the package.
  await safari.click();
  await expect(page).toHaveURL(/\/packages\/chitwan-safari$/);
});

test("folds the longer topics, and prints them all", async ({ page }) => {
  await page.goto("/packages/everest-panorama");
  const topics = page.locator("#know-before");
  const [first, second] = [topics.getByText("Regular hill walks"), topics.getByRole("table")];
  await expect(first).toBeVisible();
  await expect(second).toBeHidden();
  await topics.getByText("Average temperatures").click();
  await expect(second).toContainText("Day: 5 to 12°C");
  await expect(first).toBeVisible();
  await topics.getByRole("button", { name: "Collapse All" }).click();
  await expect(first).toBeHidden();
  await topics.getByRole("button", { name: "Expand All" }).click();
  await expect(second).toBeVisible();
  await topics.getByRole("button", { name: "Collapse All" }).click();
  await page.emulateMedia({ media: "print" });
  await expect(first).toBeVisible();
  await expect(second).toBeVisible();
});

test("lists everything to pack by category, with nothing folded", async ({ page }) => {
  await page.goto("/packages/everest-panorama");
  const packing = page.locator("#packing");
  await expect(packing.getByRole("heading", { level: 3 })).toHaveText(["Clothing", "Footwear", "Documents & Money"]);
  await expect(packing.getByRole("listitem")).toHaveCount(7);
  await expect(packing.getByRole("button")).toHaveCount(0);
  await page.emulateMedia({ media: "print" });
  await expect(packing.getByText("Rupees in small notes")).toBeVisible();
});

test("shows the facts that staff added after the usual ones", async ({ page }) => {
  await page.goto("/packages/everest-panorama");
  await expect(page.locator("dl").first().locator("dt").last()).toHaveText("Walking per Day");
  await expect(page.locator("dl").first().locator("dd").last()).toHaveText("5–6 hours");
});

test("answers questions in groups, one at a time on screen and all of them on paper", async ({ page }) => {
  await page.goto("/packages/everest-panorama");
  const faqs = page.locator("#faqs");
  const [book, change, experience, water] = ["At least a month or two ahead", "Often, depending on availability", "No, but you should be reasonably fit", "Only drink boiled or treated water"].map((text) => faqs.getByText(text)) as [Locator, Locator, Locator, Locator];
  await expect(book).toBeVisible();
  await faqs.getByText("Can I change my dates after booking?").click();
  await expect(change).toBeVisible();
  await expect(book).toBeHidden();
  await faqs.getByRole("tab", { name: "Planning & Booking" }).press("ArrowRight");
  await expect(faqs.getByRole("tab", { name: "On the Trail" })).toBeFocused();
  await expect(experience).toBeVisible();
  await expect(change).toBeHidden();

  await page.emulateMedia({ media: "print" });
  for (const answer of [book, change, experience, water]) await expect(answer).toBeVisible();
  const data = await page.locator('script[type="application/ld+json"]').allTextContents();
  expect(data.map((text) => JSON.parse(text)).find((item) => item["@type"] === "FAQPage").mainEntity).toHaveLength(4);
});

test("shows the reviews in a carousel above the related packages, with a link to the rest", async ({ page }) => {
  await page.goto("/packages/everest-panorama");
  const reviews = page.locator("section").filter({ has: page.getByRole("heading", { name: "Traveler Reviews" }) });
  const top = async (name: string) => (await page.getByRole("heading", { name }).boundingBox())!.y;
  expect(await top("Traveler Reviews")).toBeGreaterThan(await top("Useful Information"));
  expect(await top("Traveler Reviews")).toBeLessThan(await top("Related Packages"));
  await expect(reviews).toContainText("Rated 5.0 out of 5 from 5 reviews.");
  // Only the review in the centre is offered to screen readers.
  const current = reviews.getByRole("listitem");
  await expect(current).toHaveCount(1);
  await expect(current).toContainText("Angelina Rose");
  // The others are out of sight, not cut off at the edge of the column.
  await expect(reviews.locator("li").filter({ visible: true })).toHaveCount(1);
  await reviews.getByRole("button", { name: "Show the review by Andrew Simon" }).click();
  await expect(current).toContainText("Andrew Simon");
  await page.keyboard.press("ArrowLeft");
  await page.keyboard.press("ArrowLeft");
  await expect(current).toContainText("Traveller Five");
  await reviews.getByRole("link", { name: "Read all traveler reviews" }).click();
  await expect(page).toHaveURL(/\/testimonials$/);
});

for (const width of [390, 1440]) {
  test(`the links above the overview lead to each section and mark it, at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.goto("/packages/everest-panorama");
    const links = page.getByRole("navigation", { name: "On this page" });
    await expect(links.getByRole("link")).toHaveText(["Overview", "Itinerary", "At a Glance", "Trip Map", "Cost Details", "Dates & Price", "Useful Info", "Know Before You Go", "Packing List", "FAQs", "Reviews"]);
    for (const [label, id] of [["Reviews", "reviews"], ["FAQs", "faqs"], ["Packing List", "packing"], ["Know Before You Go", "know-before"], ["Useful Info", "useful-info"], ["Trip Map", "trip-map"], ["Cost Details", "cost"], ["Dates & Price", "dates"], ["At a Glance", "at-a-glance"], ["Itinerary", "itinerary"], ["Overview", "overview"]] as const) {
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
    for (const [label, id] of [["Cost Details", "cost"], ["FAQs", "faqs"], ["Reviews", "reviews"]] as const) {
      await links.getByRole("link", { name: label }).click();
      await expect.poll(async () => (await page.locator(`#${id}`).boundingBox())!.y).toBeLessThan(120);
      const [bar, card] = [(await links.boundingBox())!, (await page.locator("#book").boundingBox())!];
      expect(card.y, label).toBeGreaterThanOrEqual(bar.y + bar.height);
      expect(card.y + card.height, label).toBeLessThanOrEqual(height);
    }
  });
}

test("shows the exchange rates clear of the booking card", async ({ page }) => {
  await page.goto("/packages/everest-panorama");
  const rates = page.getByRole("region", { name: "Exchange Rates" });
  // The rates come from Nepal Rastra Bank, and are left out if it can't be reached.
  test.skip((await rates.count()) === 0, "no exchange rates");
  await rates.scrollIntoViewIfNeeded();
  const [box, card] = [(await rates.boundingBox())!, (await page.locator("#book").boundingBox())!];
  expect(box.x + box.width).toBeLessThanOrEqual(card.x);
  await rates.getByRole("button", { name: "Trek Cost" }).click();
  await expect(rates).toContainText("Per person, from");
});

test("opens the trip map full screen", async ({ page }) => {
  await page.goto("/packages/everest-panorama");
  await page.getByRole("button", { name: /View map/ }).click();
  const viewer = page.getByRole("dialog", { name: "Trip maps" });
  await expect(viewer).toContainText("Sample trip map");
  await page.keyboard.press("Escape");
  await expect(viewer).toHaveCount(0);
});

test("choosing a group departure beside the page goes to its dates", async ({ page }) => {
  await page.goto("/packages/everest-panorama");
  const card = page.getByRole("complementary", { name: "Book this trip" });
  const dates = page.getByRole("heading", { name: "Dates & prices" });
  await card.getByRole("button", { name: "Private trip" }).click();
  await expect(dates).not.toBeInViewport();
  await card.getByRole("button", { name: "Group departure" }).click();
  await expect(dates).toBeInViewport();
  await expect(card.getByRole("button", { name: "Group departure" })).toBeInViewport();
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
  await expect(trip).toContainText("Dedicated Personal Porter (Up to 20 kg)US$180");
  const helicopter = page.getByLabel(/Helicopter Upgrade/);
  await helicopter.check();
  await expect(trip).toContainText("(One-Way) × 2US$700");
  await expect(trip).toContainText("Total Trip PriceUS$3,330");
  await helicopter.uncheck();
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
    route.fulfill({ headers: { "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Headers": "*" }, json: { status: "success", message: "", data: { code: "LANGTANG5", type: "PERCENT", value: 5, maxDiscount: null, minSubtotal: 0 } } }),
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
