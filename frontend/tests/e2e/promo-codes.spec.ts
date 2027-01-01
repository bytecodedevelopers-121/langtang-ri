import { expect, test, type Page } from "@playwright/test";

const headers = { "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Headers": "*" };
const CODES: Record<string, object> = {
  TEN: { type: "PERCENT", value: 10, maxDiscount: null, minSubtotal: 0 },
  CAPPED: { type: "PERCENT", value: 50, maxDiscount: 200, minSubtotal: 0 },
  FIFTY: { type: "FIXED", value: 50, maxDiscount: null, minSubtotal: 3000 },
};

/** Two people on a trip of US$1,225 each. */
async function open(page: Page) {
  const checks: Record<string, unknown>[] = [];
  const bookings: Record<string, unknown>[] = [];
  const answer = { refusal: "" };
  await page.route("**/api/booking-options/promo-code", (route) => {
    const body = route.request().postDataJSON();
    checks.push(body);
    const found = CODES[body.code.toUpperCase()];
    if (!found) return route.fulfill({ status: 404, headers, json: { status: "error", message: "That code has expired.", data: null } });
    return route.fulfill({ headers, json: { status: "success", message: "", data: { code: body.code.toUpperCase(), ...found } } });
  });
  await page.route("**/api/bookings", (route) => {
    bookings.push(route.request().postDataJSON());
    if (!answer.refusal) return route.fulfill({ status: 201, headers, json: { status: "success", message: "", data: { reference: "LR-TEST2345" } } });
    return route.fulfill({ status: 409, headers, json: { status: "error", message: `${answer.refusal} Remove the code or try another one.`, data: null, errors: [{ field: "promoCode", message: answer.refusal }] } });
  });
  await page.goto("/book/everest-panorama");
  return { checks, bookings, answer, trip: page.getByRole("region", { name: "Your trip" }), code: page.getByLabel("Have a Promo or Coupon Code?"), apply: page.getByRole("button", { name: "Apply Code" }) };
}

async function fillIn(page: Page) {
  await page.getByLabel("Full Name").fill("Test Person");
  await page.getByLabel("Email Address").fill("test@example.com");
  await page.getByLabel("Country / Nationality").selectOption("NP");
  await page.getByLabel("Phone Number").fill("555 234 5678");
  await page.getByLabel(/I accept/).check();
}

test("asks about the code for this trip, and shows what it takes off", async ({ page }) => {
  const { checks, trip, code, apply } = await open(page);
  await code.fill("ten");
  await expect(page.getByText("Press Apply Code to use it.")).toBeVisible();
  await apply.click();
  await expect(page.getByText("10% discount applied.")).toBeVisible();
  await expect(trip).toContainText("Promo Discount− US$245");
  await expect(trip).toContainText("Total Trip PriceUS$2,205");
  expect(checks).toEqual([{ code: "ten", packageSlug: "everest-panorama" }]);

  // Another code in the box means the first one no longer counts.
  await code.fill("capped");
  await expect(trip).toContainText("Total Trip PriceUS$2,450");
  await code.press("Enter");
  await expect(page.getByText("US$200 discount applied.")).toBeVisible();
  await expect(trip).toContainText("Total Trip PriceUS$2,250");

  await code.fill("old");
  await apply.click();
  await expect(page.getByText("That code has expired.")).toBeVisible();
  await expect(trip).toContainText("Total Trip PriceUS$2,450");
});

test("a code for larger bookings counts once the booking is large enough, and isn't sent before", async ({ page }) => {
  const { bookings, trip, code, apply } = await open(page);
  await code.fill("fifty");
  await apply.click();
  await expect(page.getByText("This code is for bookings of at least US$3,000")).toBeVisible();
  await expect(trip).toContainText("Total Trip PriceUS$2,450");
  await page.getByLabel(/Helicopter Upgrade/).check();
  await expect(page.getByText("US$50 discount applied.")).toBeVisible();
  await expect(trip).toContainText("Total Trip PriceUS$3,100");
  await page.getByLabel(/Helicopter Upgrade/).uncheck();
  await fillIn(page);
  await page.getByRole("button", { name: "Place My Booking" }).click();
  await expect(page.getByText("LR-TEST2345")).toBeVisible();
  expect(bookings).toMatchObject([{ promoCode: null, total: 2450 }]);
});

test("a code that stops working is taken off, and nothing that was typed is lost", async ({ page }) => {
  const { bookings, answer, trip, code, apply } = await open(page);
  await fillIn(page);
  await code.fill("ten");
  await apply.click();
  await expect(page.getByText("10% discount applied.")).toBeVisible();
  answer.refusal = "That code has been used up.";
  const submit = page.getByRole("button", { name: "Place My Booking" });
  await submit.click();
  await expect(page.getByRole("alert").filter({ hasText: "That code has been used up. We’ve taken it off your booking." })).toBeVisible();
  await expect(page.locator("#promo-result")).toHaveText("That code has been used up.");
  await expect(trip).toContainText("Total Trip PriceUS$2,450");
  await expect(page.getByLabel("Full Name")).toHaveValue("Test Person");
  // Never sent again at the higher price by itself.
  expect(bookings).toHaveLength(1);

  answer.refusal = "";
  await submit.click();
  await expect(page.getByText("LR-TEST2345")).toBeVisible();
  expect(bookings).toMatchObject([{ promoCode: "TEN", total: 2205 }, { promoCode: null, total: 2450 }]);
  expect(bookings[1]!.submissionId).not.toBe(bookings[0]!.submissionId);
});

test("the booking can't be sent while a code is being checked", async ({ page }) => {
  const { code, apply } = await open(page);
  let answer = () => {};
  const wait = new Promise<void>((resolve) => (answer = resolve));
  await page.route("**/api/booking-options/promo-code", async (route) => {
    await wait;
    await route.fallback();
  });
  await code.fill("ten");
  await apply.click();
  await expect(page.getByRole("button", { name: "Place My Booking" })).toBeDisabled();
  await expect(code).toHaveAttribute("readonly");
  answer();
  await expect(page.getByText("10% discount applied.")).toBeVisible();
  await expect(page.getByRole("button", { name: "Place My Booking" })).toBeEnabled();
});
