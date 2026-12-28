import { expect, test } from "@playwright/test";

for (const width of [360, 768, 1024, 1440]) {
  test(`testimonials page loads cleanly at ${width}px, with no sideways scrolling`, async ({ page }) => {
    const problems: string[] = [];
    const youtube: string[] = [];
    page.on("pageerror", (error) => problems.push(error.message));
    page.on("console", (message) => message.type() === "error" && problems.push(message.text()));
    page.on("response", (response) => response.status() >= 400 && problems.push(`${response.status()} ${response.url()}`));
    page.on("request", (request) => /youtube/.test(new URL(request.url()).hostname) && youtube.push(request.url()));

    await page.setViewportSize({ width, height: 900 });
    await page.goto("/testimonials");
    await expect(page.getByRole("heading", { level: 1, name: "Testimonials" })).toBeVisible();
    await page.getByRole("contentinfo").scrollIntoViewIfNeeded();
    await page.waitForLoadState("networkidle");

    expect(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)).toBeLessThanOrEqual(0);
    expect(problems).toEqual([]);
    expect(youtube, "YouTube must not load before someone presses play").toEqual([]);
  });
}

test("plays a video on request, and stops it when closed", async ({ page }) => {
  await page.route(/youtube-nocookie\.com/, (route) => route.fulfill({ contentType: "text/html", body: "player" }));
  await page.goto("/testimonials");
  const play = page.getByRole("button", { name: /^Play the video from/ }).first();
  await play.click();
  const dialog = page.getByRole("dialog", { name: /^Video from/ });
  await expect(dialog.locator("iframe")).toHaveAttribute("src", /^https:\/\/www\.youtube-nocookie\.com\/embed\/[\w-]{11}\?/);
  await dialog.getByRole("button", { name: "Close video" }).click();
  await expect(page.locator("iframe")).toHaveCount(0);
  await expect(play).toBeFocused();
});
