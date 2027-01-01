import { expect, test, type Page } from "@playwright/test";
import { api, mockApi } from "./mock-api";

const SITE = "http://site.test";
const EVERYTHING = ["read:website", "update:website", "publish:website"];

interface Section {
  type: string;
  visible: boolean;
  data: Record<string, unknown>;
}

/** An API with one page, and a website whose preview reports what it is told. */
async function openEditor(page: Page, permissions = EVERYTHING) {
  const server = {
    version: 1,
    sections: [
      { type: "hero", visible: true, data: { heading: "Old heading", image: "/images/home/a.webp" } },
      { type: "weather", visible: true, data: { heading: "Weather Updates" } },
      { type: "faq", visible: true, data: { heading: "Questions", intro: "", items: [{ question: "Is it cold?", answer: "Yes." }, { question: "Is it high?", answer: "Very." }] } },
      { type: "associations", visible: true, data: { heading: "With", items: [{ name: "NMA", image: "/images/logos/nma.webp", link: "", footer: "yes" }] } },
      { type: "cta", visible: true, data: { heading: "Go", image: "/images/home/b.webp", buttonLabel: "Packages", buttonLink: "/packages", secondButtonLabel: "Shop", secondButtonLink: "https://shop.test" } },
    ] as Section[],
    unpublished: false,
    saves: 0,
    refresh: "live",
    /** Someone else saves. */
    changeElsewhere() {
      this.version++;
      this.sections = this.sections.map((section) => (section.type === "hero" ? { ...section, data: { ...section.data, heading: "Theirs" } } : section));
    },
  };
  await mockApi(page, { permissions });
  await page.route(/\/api\/cache-refresh/, (route) => {
    const state = server.refresh;
    if (state === "updating") server.refresh = "live";
    return route.fulfill(api({ state, pending: 0, lastError: null, lastRefreshedAt: null }));
  });
  await page.route(/\/api\/site-pages\/home/, (route) => {
    const request = route.request();
    const { pathname } = new URL(request.url());
    const body = request.postDataJSON() as { version?: number; content?: { sections: Section[] } } | null;
    if (pathname.endsWith("/preview")) return route.fulfill(api({ url: `${SITE}/api/preview?page=home&token=t` }));
    if (pathname.endsWith("/history")) return route.fulfill(api([{ id: "r1", note: "Original text", createdAt: "2026-12-29T06:00:00.000Z", createdBy: null }]));
    if (body?.version && body.version !== server.version) return route.fulfill(api(null, 409));
    if (pathname.endsWith("/draft")) {
      Object.assign(server, { version: server.version + 1, sections: body!.content!.sections, unpublished: true, saves: server.saves + 1 });
    }
    if (pathname.endsWith("/publish")) {
      const faq = server.sections.find(({ type }) => type === "faq")!.data.items as { answer: string }[];
      const empty = faq.findIndex(({ answer }) => !answer);
      if (empty >= 0) {
        const refusal = { status: "error", statusCode: 422, message: "Some parts still need your attention.", data: null, errors: [{ field: `faq.items.${empty}.answer`, message: "Please fill this in" }] };
        return route.fulfill({ status: 422, contentType: "application/json", body: JSON.stringify(refusal) });
      }
      Object.assign(server, { version: server.version + 1, unpublished: false, refresh: "updating" });
    }
    return route.fulfill(
      api({
        key: "home", title: "Home page", path: "/", version: server.version, content: { seo: { title: "T", description: "D" }, sections: server.sections },
        hasUnpublishedChanges: server.unpublished, checkFirst: null, updatedAt: "2026-12-29T06:00:00.000Z", updatedBy: "Ana", publishedAt: null, publishedBy: null,
      }),
    );
  });
  await page.route(`${SITE}/**`, (route) =>
    route.fulfill({
      contentType: "text/html",
      body: `<ul id="log"></ul><div data-cms-section="weather">Weather here</div><script>
        const tell = (type, more) => parent.postMessage({ source: "langtang-website", type, ...more }, "*");
        addEventListener("message", ({ data }) => { log.innerHTML += "<li>" + data.type + (data.section ? " " + data.section : "") + "</li>"; });
        addEventListener("click", () => tell("select", { section: "weather" }));
        tell("ready");
      </script>`,
    }),
  );
  await page.goto("/website/home");
  await expect(page.getByRole("heading", { name: "Home page" })).toBeVisible();
  return { server, preview: page.frameLocator("iframe"), draft: page.getByRole("status", { name: "Draft" }) };
}

const confirm = (page: Page, name: string) => page.getByRole("dialog").getByRole("button", { name, exact: true }).click();

test("typing saves by itself, updates the preview, and is published on request", async ({ page }) => {
  const { server, preview, draft } = await openEditor(page);
  const publish = page.getByRole("button", { name: "Publish" });
  await expect(publish).toBeDisabled();

  await page.getByRole("button", { name: "Top of the page" }).click();
  await expect(preview.locator("#log")).toContainText("select hero");
  await page.getByLabel("Heading").press("End");
  await page.getByLabel("Heading").pressSequentially(" and more", { delay: 20 });
  await expect(draft).toHaveText("Draft saved, not published yet");
  expect(server.saves).toBe(1);
  expect(server.sections[0]!.data.heading).toBe("Old heading and more");
  await expect(preview.locator("#log")).toContainText("refresh");

  await publish.click();
  await confirm(page, "Publish");
  await expect(page.getByText("Published.")).toBeVisible();
  await expect(publish).toBeDisabled();
  await expect(page.getByText("Website up to date")).toBeVisible();
});

test("sections move and hide, except the first and the last", async ({ page }) => {
  const { server, draft } = await openEditor(page);
  const labels = () => page.getByRole("list", { name: "Sections" }).getByRole("listitem");
  await expect(page.getByRole("button", { name: "Move up: Weather" })).toBeDisabled();
  await expect(page.getByRole("switch", { name: /Top of the page|Closing banner/ })).toHaveCount(0);

  await page.getByRole("button", { name: "Move down: Weather" }).click();
  await expect(labels()).toContainText(["Top of the page", "Questions & answers", "Weather", "Closing banner"]);
  await page.getByRole("switch", { name: "Show on the page: Weather" }).click();
  await labels().nth(1).dragTo(labels().nth(2));
  await expect(labels()).toContainText(["Top of the page", "Weather", "Questions & answers", "Associations", "Closing banner"]);
  await expect(draft).toHaveText("Draft saved, not published yet");
  expect(server.sections.map(({ type, visible }) => [type, visible])).toEqual([["hero", true], ["weather", false], ["faq", true], ["associations", true], ["cta", true]]);
});

test("a click in the preview opens that section", async ({ page }) => {
  const { preview } = await openEditor(page);
  await preview.getByText("Weather here").click();
  await expect(page.getByRole("heading", { name: "Weather", level: 2 })).toBeVisible();
});

test("questions are added, ordered and deleted, and publishing points at what is missing", async ({ page }) => {
  const { server, draft } = await openEditor(page);
  await page.getByRole("button", { name: "Questions & answers", exact: true }).click();
  await page.getByRole("button", { name: "Add a question" }).click();
  await page.getByLabel("Question", { exact: true }).fill("Is it far?");
  // Nothing in the form sticks out of its panel.
  expect(await page.getByRole("region", { name: "Questions & answers" }).evaluate((form) => form.scrollWidth - form.clientWidth)).toBe(0);
  await page.getByRole("button", { name: "Move up: Is it far?" }).click();
  await page.getByRole("button", { name: "Delete: Is it cold?" }).click();
  await confirm(page, "Delete");
  await expect(draft).toHaveText("Draft saved, not published yet");
  await page.getByRole("button", { name: "All sections" }).click();

  await page.getByRole("button", { name: "Publish" }).click();
  await confirm(page, "Publish");
  await expect(page.getByRole("heading", { name: "Questions & answers" })).toBeVisible();
  // The question to fix is open, with the cursor in its answer.
  await expect(page.getByText("Please fill this in")).toBeVisible();
  const answer = page.getByRole("textbox", { name: "Answer", exact: true });
  await expect(answer).toBeFocused();
  await expect(answer).toBeInViewport();
  // Trying again goes there again, also from inside the form.
  await page.getByRole("button", { name: "Is it far?", exact: true }).click();
  await expect(answer).toHaveCount(0);
  await page.getByRole("button", { name: "Publish" }).click();
  await confirm(page, "Publish");
  await expect(answer).toBeFocused();
  await answer.fill("A day's drive.");
  await expect(page.getByText("Please fill this in")).toHaveCount(0);
  await page.getByRole("button", { name: "Publish" }).click();
  await confirm(page, "Publish");
  await expect(page.getByText("Published.")).toBeVisible();
  expect(server.sections.find(({ type }) => type === "faq")!.data.items).toEqual([{ question: "Is it far?", answer: "<p>A day's drive.</p>" }, { question: "Is it high?", answer: "Very." }]);
});

test("buttons can lead to a page or to any address", async ({ page }) => {
  const { server, draft } = await openEditor(page);
  await page.getByRole("button", { name: "Closing banner" }).click();
  await expect(page.getByLabel("The second button opens: address")).toHaveValue("https://shop.test");
  await page.getByLabel("The second button opens", { exact: true }).selectOption({ label: "Contact" });
  await page.getByLabel("The first button opens", { exact: true }).selectOption({ label: "Another address…" });
  await page.getByLabel("The first button opens: address").fill("/packages/loop");
  await expect(draft).toHaveText("Draft saved, not published yet");
  expect(server.sections.at(-1)!.data).toMatchObject({ buttonLink: "/packages/loop", secondButtonLink: "/contact" });
});

test("logos can open a website or nothing, and every one can be deleted", async ({ page }) => {
  const { server, draft } = await openEditor(page);
  const logos = () => server.sections.find(({ type }) => type === "associations")!.data.items;
  await page.getByRole("button", { name: "Associations", exact: true }).click();
  await page.getByRole("button", { name: "NMA", exact: true }).click();
  const opens = page.getByLabel("The logo opens", { exact: true });
  await expect(opens).toHaveValue("");
  await expect(page.getByRole("button", { name: "Change logo" })).toBeVisible();
  await opens.selectOption({ label: "Another address…" });
  await page.getByLabel("The logo opens: address").fill("https://nma.test");
  await page.getByLabel("Show in the footer too").selectOption("no");
  await expect(draft).toHaveText("Draft saved, not published yet");
  expect(logos()).toEqual([{ name: "NMA", image: "/images/logos/nma.webp", link: "https://nma.test", footer: "no" }]);

  await opens.selectOption({ label: "No link" });
  await expect.poll(logos).toMatchObject([{ link: "" }]);
  await page.getByRole("button", { name: "Delete: NMA" }).click();
  await confirm(page, "Delete");
  await expect.poll(logos).toEqual([]);
});

for (const [choice, result] of [["Keep mine", "Mine"], ["Use their version", "Theirs"]] as const) {
  test(`when someone else saved first: ${choice}`, async ({ page }) => {
    const { server, draft } = await openEditor(page);
    await page.getByRole("button", { name: "Top of the page" }).click();
    server.changeElsewhere();
    await page.getByLabel("Heading").fill("Mine");
    await expect(page.getByRole("dialog")).toContainText("Someone else changed this page");
    expect(server.sections[0]!.data.heading).toBe("Theirs");
    await confirm(page, choice);
    await expect(page.getByRole("dialog")).toHaveCount(0);
    await expect(page.getByLabel("Heading")).toHaveValue(result);
    await expect(draft).not.toHaveText("Not saved");
    expect(server.sections[0]!.data.heading).toBe(result);
  });
}

test("each role sees only what it may do", async ({ page }) => {
  await openEditor(page, ["read:website", "update:website"]);
  await expect(page.getByText("Someone who may publish puts them on the website.")).toBeVisible();
  await expect(page.getByRole("button", { name: "Publish" })).toHaveCount(0);
  await openEditor(page, ["read:website"]);
  await expect(page.getByRole("switch")).toHaveCount(0);
  await page.getByRole("button", { name: "Top of the page" }).click();
  await expect(page.getByLabel("Heading")).toBeDisabled();
});

test("on a phone, the form and the preview take turns", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 800 });
  await openEditor(page);
  await expect(page.locator("iframe")).toBeHidden();
  await page.getByRole("button", { name: "preview", exact: true }).click();
  await expect(page.locator("iframe")).toBeVisible();
  await expect(page.getByRole("list", { name: "Sections" })).toBeHidden();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
});
