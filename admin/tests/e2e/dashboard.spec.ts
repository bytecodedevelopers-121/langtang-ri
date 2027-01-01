import { expect, test } from "@playwright/test";
import { api, listOf, mockApi } from "./mock-api";

const message = {
  id: "m1", name: "Asker Person", email: "asker@example.com", type: "Trip question", url: "/contact", phone: null, message: "Is April a good month?",
  numberOfTraveller: 3, ipAddress: null, country: null, countryCode: null, isRead: false, createdAt: "2026-12-28T06:00:00.000Z",
};
const booking = {
  id: "b1", reference: "LR-7K2MQX9P", packageId: "p1", packageName: "Langtang Trek", startDate: "2027-04-10", travelers: 2, total: 1380, balance: 1380, paymentState: "unpaid",
  fullName: "Test Person", country: "NP", status: "NEW", createdAt: "2026-12-28T06:00:00.000Z",
};

test("shows what needs attention, and opens it", async ({ page }) => {
  await mockApi(page, { permissions: ["read:booking", "read:contact", "update:contact", "create:package"] });
  await page.route(/\/api\/bookings/, (route) =>
    route.fulfill(
      api(
        route.request().url().includes("/departures")
          ? [
              { packageId: "p1", packageName: "Langtang Trek", startDate: "2027-04-10", spotsLeft: 8, confirmed: 4, waiting: 2 },
              { packageId: "p2", packageName: "Everest View", startDate: "2027-05-01", spotsLeft: null, confirmed: 0, waiting: 0 },
            ]
          : listOf([booking]),
      ),
    ),
  );
  let isRead = false;
  await page.route(/\/api\/contacts/, (route) => {
    const { pathname } = new URL(route.request().url());
    if (pathname.endsWith("/types")) return route.fulfill(api(["Trip question"]));
    if (pathname.endsWith("/read")) isRead = true;
    if (/\/m1(\/read)?$/.test(pathname)) return route.fulfill(api({ ...message, isRead }));
    return route.fulfill(api(listOf(isRead ? [] : [message])));
  });

  await page.goto("/dashboard");
  await expect(page.getByRole("region", { name: "New bookings" }).getByRole("link", { name: /Test Person.*Langtang Trek/ })).toHaveAttribute("href", "/bookings/b1");
  await expect(page.getByRole("navigation", { name: "Quick add" }).getByRole("link")).toHaveText(["Add package"]);
  // Not allowed to see the visitor numbers.
  await expect(page.getByText(/Website visits/)).toHaveCount(0);

  const departures = page.getByRole("region", { name: "Upcoming departures" });
  await expect(departures.getByRole("listitem").first()).toContainText("8 places left4 confirmed2 waiting for you");
  await departures.getByRole("link", { name: /Langtang Trek/ }).click();
  await expect(page).toHaveURL(/\/bookings\?packageId=p1&startDate=2027-04-10&date=group$/);
  await expect(page.getByText("Only Langtang Trek, starting 10 Apr 2027")).toBeVisible();
  await page.getByRole("button", { name: "Show all" }).click();
  await expect(page).toHaveURL(/\/bookings$/);

  await page.goto("/dashboard");
  await page.getByRole("region", { name: "Unread messages" }).getByRole("link", { name: /Asker Person/ }).click();
  const drawer = page.getByRole("dialog");
  await expect(drawer).toContainText("Is April a good month?");
  await expect(drawer.getByRole("link", { name: "Reply by email" })).toHaveAttribute("href", "mailto:asker%40example.com?subject=Re%3A%20Trip%20question");
  await expect.poll(() => isRead).toBe(true);
  await drawer.getByRole("button", { name: "Close" }).click();
  await expect(page).toHaveURL(/\/contacts$/);
});

test("the menu shows each list once, and opens the group of the current page", async ({ page }) => {
  await mockApi(page, { permissions: ["read:package", "read:category", "read:tag"] });
  await page.goto("/tags");
  const menu = page.getByRole("navigation").first();
  await expect(menu.getByRole("button", { name: "Blogs" })).toHaveAttribute("aria-expanded", "true");
  await expect(menu.getByRole("link")).toHaveText(["Dashboard", "Packages", "Categories", "Category Types", "Tags", "Profile Management", "Change Password"]);
  await page.getByRole("button", { name: "Collapse" }).click();
  await menu.getByRole("link", { name: "Blogs" }).click();
  await expect(page).toHaveURL(/\/categories$/);
});
