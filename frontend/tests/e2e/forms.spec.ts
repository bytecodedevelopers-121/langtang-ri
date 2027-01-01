import { expect, test, type Page } from "@playwright/test";
import { stubCaptcha } from "./stub-captcha";

const hasCaptcha = Boolean(process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY);

test.beforeEach(({ page }) => stubCaptcha(page));

const reply = (status: number, message = "") => ({
  status,
  contentType: "application/json",
  headers: { "access-control-allow-origin": "*", "access-control-allow-headers": "*" },
  body: JSON.stringify({ status: status < 400 ? "success" : "error", statusCode: status, message, data: null }),
});

async function fillPerson(page: Page) {
  await page.getByLabel("First Name").fill("Sarah");
  await page.getByLabel("Last Name").fill("Jenkins");
  await page.getByLabel("Email Address").fill("sarah@example.com");
  await page.getByLabel("Phone country code").selectOption("GB");
  await page.getByLabel("Phone Number").fill("20 7946 0000");
}

test("a contact message is sent, after a failed try that keeps what was typed", async ({ page }) => {
  const sent: unknown[] = [];
  await page.route("**/api/contacts", (route) => {
    if (route.request().method() === "OPTIONS") return route.fulfill(reply(200));
    sent.push(route.request().postDataJSON());
    return route.fulfill(sent.length === 1 ? reply(429, "Too many messages, please try again later.") : reply(201));
  });
  await page.goto("/contact");
  const send = page.getByRole("button", { name: "Submit Message" });
  await send.click();
  expect(sent).toEqual([]);
  await expect(page.getByLabel("First Name")).toBeFocused();
  await expect(page.getByText("Please fill this in.")).toHaveCount(5);

  await fillPerson(page);
  await page.getByLabel("Subject").fill("April dates");
  await page.getByLabel("Message").fill("Is April a good month?");
  await send.click();
  await expect(page.getByText("Too many messages, please try again later.")).toBeVisible();
  await expect(page.getByLabel("Message")).toHaveValue("Is April a good month?");
  if (hasCaptcha) await expect(page.locator("[name=captchaToken]")).toHaveValue("captcha-2");
  await send.click();
  await expect(page.getByRole("heading", { name: "Your message is sent" })).toBeFocused();
  expect(sent[1]).toEqual({
    ...(hasCaptcha && { captchaToken: "captcha-2" }),
    name: "Sarah Jenkins", email: "sarah@example.com", phone: "+44 20 7946 0000", type: "Contact form", url: "/contact",
    message: "Subject: April dates\n\nIs April a good month?",
  });
});

test("mistakes are explained under the fields", async ({ page }) => {
  await page.goto("/custom-trip");
  await page.getByLabel("Email Address").fill("sarah@example");
  await page.getByLabel("Phone Number").fill("-----");
  await page.getByLabel("Number of Adults").fill("0");
  await page.getByLabel("Approx. Date of Travel").fill("2020-01-01");
  await page.getByRole("button", { name: "Submit Tailored Trip" }).click();
  await expect(page.getByLabel("Trip Type")).toBeFocused();
  await expect(page.getByLabel("Trip Type")).toHaveAccessibleDescription("Please choose one.");
  await expect(page.getByLabel("Approx. Date of Travel")).toHaveAccessibleDescription("Please choose a later date.");
  await expect(page.getByLabel("Number of Adults")).toHaveAccessibleDescription("Please enter 1 or more.");
  await expect(page.getByLabel("Email Address")).toHaveAccessibleDescription(/full email address/);
  await expect(page.getByLabel("Phone Number")).toHaveAccessibleDescription("Please enter a full phone number.");
  await page.getByLabel("Email Address").fill("sarah@example.com");
  await expect(page.getByLabel("Email Address")).not.toHaveAttribute("aria-invalid");
});

for (const [path, button] of [["/contact", "Submit Message"], ["/custom-trip", "Submit Tailored Trip"], ["/upload-images", "Submit Trek Album"], ["/book/everest-panorama", "Place My Booking"]] as const) {
  test(`${path} can't be sent before its captcha is done`, async ({ page }) => {
    test.skip(!hasCaptcha, "Build and test with NEXT_PUBLIC_TURNSTILE_SITE_KEY to check the captcha");
    await page.unrouteAll();
    await stubCaptcha(page, { answers: false });
    await page.goto(path);
    await expect(page.getByText("Security check", { exact: true })).toBeVisible();
    await page.getByRole("button", { name: button }).click();
    await expect(page.getByText("Please wait until the security check is done, then try again.")).toBeVisible();
  });
}

test("a custom trip reaches staff as a readable message", async ({ page }) => {
  let sent: { message: string } | undefined;
  await page.route("**/api/contacts", (route) => {
    if (route.request().method() !== "OPTIONS") sent = route.request().postDataJSON();
    return route.fulfill(reply(201));
  });
  await page.goto("/custom-trip");
  await page.getByLabel("Trip Type").selectOption({ index: 1 });
  const type = await page.getByLabel("Trip Type").inputValue();
  await page.getByLabel("Approx. Date of Travel").fill("2030-04-10");
  await page.getByLabel("Number of Adults").fill("2");
  await page.getByLabel("Children under 10").fill("1");
  await page.getByLabel("More Information").fill("Slow pace, please.");
  // The phone code follows the country until it is chosen by hand.
  await page.getByLabel("Country", { exact: true }).selectOption("AU");
  await expect(page.getByLabel("Phone country code")).toHaveValue("AU");
  await fillPerson(page);
  await page.getByRole("button", { name: "Submit Tailored Trip" }).click();
  await expect(page.getByRole("heading", { name: "Your trip request is sent" })).toBeFocused();
  expect(sent).toMatchObject({
    type: "Custom trip", url: "/custom-trip", numberOfTraveller: 3, phone: "+44 20 7946 0000",
    message: `Trip type: ${type}\nApprox. date: Apr 10, 2030\nAdults: 2\nChildren under 10: 1\nCountry: Australia\n\nSlow pace, please.`,
  });
});

test("an album is previewed, and its photos are made smaller before they are sent", async ({ page }) => {
  let body = "";
  await page.route("**/api/trek-albums", (route) => {
    if (route.request().method() !== "OPTIONS") body = route.request().postDataBuffer()?.toString("latin1") ?? "";
    return route.fulfill(reply(201));
  });
  await page.goto("/upload-images");
  await page.getByLabel("Your Name").fill("Elena Rostova");
  await page.getByLabel("Trek Name").fill("Everest Panorama");
  await page.getByLabel("Trek Month & Year").selectOption("October");
  await page.getByLabel("Trek year").selectOption({ index: 1 });
  await page.getByLabel("Short Trek Description").fill("Crisp autumn mornings.");
  await page.getByRole("button", { name: "Submit Trek Album" }).click();
  await expect(page.getByText("Please add at least one photo.")).toBeVisible();

  const picture = await page.evaluate(async () => {
    const canvas = document.createElement("canvas");
    [canvas.width, canvas.height] = [3000, 1500];
    canvas.getContext("2d")!.fillRect(0, 0, 3000, 1500);
    return canvas.toDataURL("image/png").split(",")[1]!;
  });
  const file = (name: string, mimeType = "image/png") => ({ name, mimeType, buffer: Buffer.from(mimeType === "image/png" ? picture : "x", "base64") });
  const input = page.locator('input[type="file"]');
  await input.setInputFiles([file("ridge.png"), file("notes.pdf", "application/pdf"), file("trail.png")]);
  await expect(page.getByText("We couldn’t use notes.pdf.")).toBeVisible();
  await page.getByLabel("Photo 1 · ridge.png").fill("Golden hour");

  const preview = page.getByRole("region", { name: "Album preview" });
  await expect(preview).toContainText("2 Photos");
  await expect(preview).toContainText(/October \d{4}/);
  await expect(preview).toContainText("#1Golden hour");
  expect(await preview.getByRole("presentation").first().evaluate((image: HTMLImageElement) => [image.naturalWidth, image.naturalHeight])).toEqual([2000, 1000]);

  await page.getByRole("button", { name: "Remove photo 2" }).click();
  await expect(preview).toContainText("1 Photo");
  await input.setInputFiles(Array.from({ length: 11 }, (_, index) => file(`${index}.png`)));
  // A busy Chrome takes up to a second to save each photo.
  await expect(page.getByText("An album holds 10 photos, so 2 were left out.")).toBeVisible({ timeout: 15_000 });

  await page.getByRole("button", { name: "Submit Trek Album" }).click();
  await expect(page.getByRole("heading", { name: "Your album is with us" })).toBeFocused();
  expect(body.match(/name="photos"/g)).toHaveLength(10);
  if (hasCaptcha) expect(body).toMatch(/name="captchaToken"\r\n\r\ncaptcha-\d/);
  expect(body).toContain('["Golden hour"');
  expect(body).toMatch(/name="trekMonth"\r\n\r\n\d{4}-10\r\n/);
});

test("an album isn't sent while its photos are still being added", async ({ page }) => {
  let sent = 0;
  await page.route("**/api/trek-albums", (route) => {
    sent += 1;
    return route.fulfill(reply(201));
  });
  // Holds the photo back until the test lets it go.
  await page.addInitScript(() => {
    const read = window.createImageBitmap.bind(window) as (file: ImageBitmapSource) => Promise<ImageBitmap>;
    const release = new Promise((resolve) => window.addEventListener("release-photo", resolve));
    window.createImageBitmap = async (file: ImageBitmapSource) => {
      await release;
      return read(file);
    };
  });
  await page.goto("/upload-images");
  await page.getByLabel("Your Name").fill("Elena Rostova");
  await page.getByLabel("Trek Name").fill("Everest Panorama");
  await page.getByLabel("Short Trek Description").fill("Crisp autumn mornings.");
  await page.locator('input[type="file"]').setInputFiles("public/images/logos/langtang-ri.png");
  await expect(page.getByText("Adding your photos…")).toBeVisible();
  await page.getByRole("button", { name: "Submit Trek Album" }).click();
  await expect(page.getByText("Your photos are still being added.")).toBeVisible();
  expect(sent).toBe(0);

  await page.evaluate(() => window.dispatchEvent(new Event("release-photo")));
  await expect(page.getByRole("region", { name: "Album preview" })).toContainText("1 Photo");
  await page.getByRole("button", { name: "Submit Trek Album" }).click();
  await expect(page.getByRole("heading", { name: "Your album is with us" })).toBeVisible();
  expect(sent).toBe(1);
});
