import type { Page } from "@playwright/test";

export const api = (data: unknown, statusCode = 200, message = "") => ({
  status: statusCode,
  contentType: "application/json",
  body: JSON.stringify({ status: statusCode < 400 ? "success" : "error", statusCode, message, data }),
});

export const listOf = (items: unknown[], { page = 1, total = items.length, perPage = 20 } = {}) => {
  const totalPages = Math.ceil(total / perPage);
  return { items, meta: { currentPage: page, perPage, total, totalPages, hasNextPage: page < totalPages, hasPreviousPage: page > 1 } };
};

/** Signs in with these permissions, and answers everything else with an empty list. */
export async function mockApi(page: Page, { signedIn = true, permissions = [] as string[] } = {}) {
  const user = { userId: "1", email: "admin@example.com", role: "Editor", isSuperAdmin: false, permissions };
  await page.route("**/api/**", async (route) => {
    const path = new URL(route.request().url()).pathname;
    if (path.endsWith("/auth/refresh")) return route.fulfill(signedIn ? api({ accessToken: "t" }) : api(null, 401));
    if (path.endsWith("/auth/login")) return route.fulfill(api({ accessToken: "t" }));
    if (path.endsWith("/auth/me")) return route.fulfill(api(user));
    if (path.endsWith("/analytics/dashboard")) return route.fulfill(api({ configured: false }));
    return route.fulfill(api(listOf([])));
  });
}
