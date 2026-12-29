import { expect, test, type Page } from "@playwright/test";
import { api, listOf, mockApi } from "./mock-api";

const booking = {
  id: "b1", reference: "LR-7K2MQX9P", packageName: "Langtang Trek", durationDays: 7, startDate: "2027-04-10", isGroupDate: true, travelers: 2,
  total: 1380, amountPaid: 0, balance: 1380, paymentState: "unpaid", paymentChoice: "DEPOSIT", depositPercent: 20, payNow: 276, fullName: "Test Person", email: "test@example.com", country: "NP",
  phone: "+977 555 234 5678", whatsapp: null, notes: "Vegetarian", status: "NEW", placesHeld: 0, staffNotes: null, createdAt: "2026-12-28T06:00:00.000Z",
  package: { id: "p1", slug: "langtang", name: "Langtang Trek" }, charges: [{ label: "Langtang Trek (2 travellers)", amount: 1380 }], payments: [] as object[], invoice: null as object | null,
};
const ALL = ["read:booking", "update:booking", "delete:booking", "create:payment", "delete:payment"];

async function mockBooking(page: Page, permissions = ALL) {
  await mockApi(page, { permissions });
  let current = { ...booking };
  await page.route(/\/api\/bookings/, (route) => {
    const request = route.request();
    const { pathname } = new URL(request.url());
    const body = request.method() === "GET" || request.method() === "DELETE" ? null : request.postDataJSON();
    if (pathname.endsWith("/pdf")) return route.fulfill({ contentType: "application/pdf", body: "%PDF-1.4" });
    if (request.method() === "PATCH") current = { ...current, ...body };
    if (pathname.endsWith("/payments")) {
      const amountPaid = current.amountPaid + body.amount;
      current = { ...current, amountPaid, balance: current.total - amountPaid, paymentState: "partial", payments: [{ id: "pay1", ...body, recordedBy: { firstName: "Asha", lastName: null, email: "a@example.com" } }] };
    }
    if (pathname.endsWith("/invoice")) current = { ...current, invoice: { number: "INV-2026-00001", note: body.note, createdAt: booking.createdAt } };
    if (pathname.endsWith("/bookings")) return route.fulfill(api(listOf(new URL(request.url()).searchParams.get("payment") === "paid" ? [] : [current])));
    return route.fulfill(api(current));
  });
}

test("lists bookings, counts new ones in the menu and filters by payment", async ({ page }) => {
  await mockBooking(page);
  await page.goto("/bookings");
  await expect(page.getByRole("navigation").getByRole("link", { name: "Bookings 1 waiting" })).toBeVisible();
  await expect(page.getByRole("row", { name: /Test Person.*Langtang Trek.*10 Apr 2027.*\$1,380\.00.*Unpaid.*New/ })).toBeVisible();
  await page.getByLabel("Payment").selectOption("Paid");
  await expect(page.getByText("Nothing matches.")).toBeVisible();
  await expect(page).toHaveURL(/\?payment=paid$/);
});

test("takes a booking from new to confirmed, part paid and invoiced", async ({ page }) => {
  await mockBooking(page);
  await page.goto("/bookings");
  await page.getByText("Test Person").click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Test Person · LR-7K2MQX9P");

  await page.getByRole("button", { name: "Confirm Booking" }).click();
  const dialog = page.getByRole("dialog");
  await expect(dialog).toContainText("This takes 2 places off what is left on this date.");
  await dialog.getByRole("button", { name: "Confirm Booking" }).click();
  await expect(page.getByRole("button", { name: "Mark as Completed" })).toBeVisible();

  await page.getByRole("button", { name: "+ Record a payment" }).click();
  await page.getByLabel("Amount (US$)").fill("2000");
  await page.getByRole("button", { name: "Record Payment" }).click();
  await expect(page.getByText("Only $1,380.00 is still owed")).toBeVisible();
  await page.getByLabel("Amount (US$)").fill("276.5");
  await page.getByLabel("Receipt or transaction number").fill("TX-1");
  const request = page.waitForRequest((r) => r.method() === "POST" && r.url().endsWith("/payments"));
  await page.getByRole("button", { name: "Record Payment" }).click();
  expect((await request).postDataJSON()).toMatchObject({ amount: 276.5, method: "BANK_TRANSFER", reference: "TX-1", note: null });
  await expect(page.getByRole("list", { name: "Payments received" })).toContainText("Recorded by Asha");
  await expect(page.getByText("$1,103.50")).toBeVisible();

  await page.getByLabel("Staff notes").fill("Call on Monday");
  await page.getByRole("button", { name: "Save notes" }).click();
  await expect(page.getByRole("button", { name: "Save notes" })).toBeDisabled();

  await page.getByRole("button", { name: "Make invoice" }).click();
  const download = page.waitForEvent("download");
  await page.getByRole("button", { name: "Download PDF" }).click();
  expect((await download).suggestedFilename()).toBe("INV-2026-00001.pdf");
});

test("someone who may only look can't change a booking", async ({ page }) => {
  await mockBooking(page, ["read:booking"]);
  await page.goto("/bookings/b1");
  await expect(page.getByText("Vegetarian")).toBeVisible();
  for (const name of ["Confirm Booking", "Cancel Booking", "+ Record a payment", "Make invoice", "Save notes", "Delete this booking"]) {
    await expect(page.getByRole("button", { name })).toHaveCount(0);
  }
});
