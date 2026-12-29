import { expect, test } from "@playwright/test";
import { api, listOf, mockApi } from "./mock-api";

const pixel = "data:image/gif;base64,R0lGODlhAQABAAAAACH5BAEKAAEALAAAAAABAAEAAAICTAEAOw==";

test("an album is checked, trimmed, published and deleted", async ({ page }) => {
  await mockApi(page, { permissions: ["read:album", "update:album", "delete:album"] });
  let albums = [{
    id: "a1", name: "Elena Rostova", country: "Switzerland", trekName: "Everest Panorama", trekMonth: "2026-10", story: "Crisp mornings.", status: "NEW", ipAddress: null,
    createdAt: "2026-12-28T06:00:00.000Z", photos: [{ id: "p1", url: pixel, caption: "Golden hour" }, { id: "p2", url: pixel, caption: null }],
  }];
  await page.route(/\/api\/trek-albums/, (route) => {
    const request = route.request();
    const { pathname, searchParams } = new URL(request.url());
    if (request.method() === "PATCH") albums = albums.map((album) => ({ ...album, ...request.postDataJSON() }));
    if (request.method() === "DELETE") albums = pathname.includes("/photos/") ? albums.map((album) => ({ ...album, photos: album.photos.filter(({ id }) => !pathname.endsWith(id)) })) : [];
    if (pathname.endsWith("/all")) return route.fulfill(api(listOf(albums.filter(({ status }) => !searchParams.get("status") || status === searchParams.get("status")))));
    return route.fulfill(api(albums[0] ?? null));
  });

  await page.goto("/trek-albums");
  const menuLink = page.getByRole("navigation").first().getByRole("link", { name: /Trek Albums/ });
  await expect(menuLink).toContainText("1");
  await page.getByRole("button", { name: "Everest Panorama" }).click();
  await expect(page).toHaveURL(/album=a1/);
  const drawer = page.getByRole("dialog").filter({ hasText: "Crisp mornings." });
  await expect(drawer).toContainText("October 2026");

  await drawer.getByRole("button", { name: "Delete photo 2" }).click();
  await page.getByRole("dialog").filter({ hasText: "Delete this photo" }).getByRole("button", { name: "Delete", exact: true }).click();
  await expect(drawer.getByRole("list", { name: "Photos" }).getByRole("listitem")).toHaveCount(1);
  // The last photo stays: without it there is no album.
  await expect(drawer.getByRole("button", { name: /Delete photo/ })).toHaveCount(0);

  await drawer.getByRole("button", { name: "Publish", exact: true }).click();
  await expect(drawer).toContainText("On the website");
  await expect(menuLink).toHaveText("Trek Albums");

  await drawer.getByRole("button", { name: "Delete album" }).click();
  await page.getByRole("dialog").filter({ hasText: "and all its photos" }).getByRole("button", { name: "Delete", exact: true }).click();
  await expect(drawer).toHaveCount(0);
  await expect(page.getByText("Albums that travellers send from the website appear here.")).toBeVisible();
});
