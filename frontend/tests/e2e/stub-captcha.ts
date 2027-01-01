import type { Page } from "@playwright/test";

/** Stands in for Cloudflare, so that tests need no connection to it. Each answer is a new one: "captcha-1", "captcha-2"… Does nothing on a build without a captcha key. */
export async function stubCaptcha(page: Page, { answers = true } = {}): Promise<void> {
  await page.route("https://challenges.cloudflare.com/**", (route) =>
    route.fulfill({
      contentType: "text/javascript",
      body: `let count = 0; window.turnstile = { render(box, options) { box.textContent = "Security check"; ${answers ? 'setTimeout(() => options.callback("captcha-" + ++count), 50);' : ""} return "w"; }, remove() {} };`,
    }),
  );
}
