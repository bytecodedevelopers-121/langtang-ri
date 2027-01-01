import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { PageContent } from "@/features/site-pages/types/page-content.types";

const reply = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status });
const ok = (data: unknown) => reply({ status: "success", statusCode: 200, message: "", data });

const fetchMock = vi.fn<typeof fetch>();

beforeEach(() => {
  vi.resetModules();
  vi.stubGlobal("fetch", fetchMock);
  vi.spyOn(console, "error").mockImplementation(() => {});
});
afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
  fetchMock.mockReset();
});

describe("sample content", () => {
  const load = async () => {
    const [packages, departures, albums, testimonials, blogs, history, documents, awards, team, videos] = await Promise.all([
      import("@/features/packages/api/get-packages").then((m) => m.getPackages()),
      import("@/features/departures/api/get-departures").then((m) => m.getDepartures()),
      import("@/features/albums/api/get-albums").then((m) => m.getAlbums()),
      import("@/features/testimonials/api/get-testimonials").then((m) => m.getTestimonials()),
      import("@/features/blogs/api/get-blogs").then((m) => m.getBlogs()),
      Promise.all([import("@/lib/sample-content"), import("@/features/site-pages/data/sample-milestones")]).then(([m, data]) => m.sampleContent(data.sampleMilestones)),
      import("@/features/company-documents/api/get-company-documents").then((m) => m.getCompanyDocuments()),
      import("@/features/company-documents/api/get-company-documents").then((m) => m.getAwards()),
      import("@/features/team/api/get-team").then((m) => m.getTeam()),
      import("@/features/testimonials/api/get-testimonials").then((m) => m.getVideoTestimonials()),
    ]);
    return [packages, departures, albums, testimonials, blogs, history, documents, awards, team, videos];
  };

  it("shows while the site is being built", async () => {
    fetchMock.mockRejectedValue(new Error("offline"));
    for (const items of await load()) expect(items.length).toBeGreaterThan(0);
  });

  it("never shows on the live site", async () => {
    vi.stubEnv("NEXT_PUBLIC_APP_ENV", "production");
    fetchMock.mockRejectedValue(new Error("offline"));
    for (const items of await load()) expect(items).toEqual([]);
  });
});

describe("the home page's text", () => {
  const preview = { on: false, pass: "" };
  beforeEach(() => {
    Object.assign(preview, { on: false, pass: "" });
    vi.doMock("next/headers", () => ({
      draftMode: async () => ({ isEnabled: preview.on }),
      cookies: async () => ({ get: () => (preview.pass ? { value: preview.pass } : undefined) }),
    }));
  });
  afterEach(() => vi.doUnmock("next/headers"));

  const load = async () => (await import("@/features/site-pages/api/get-page-content")).getSitePage("home");
  const original = async () => (await import("@/features/site-pages/data/home-content")).homeContent;
  const heroOf = ({ content }: Awaited<ReturnType<typeof load>>) => content.sections.find(({ type }) => type === "hero")!.data;
  const withHero = async (data: Record<string, string>) => {
    const content = structuredClone(await original());
    Object.assign(content.sections[0]!.data, data);
    return content;
  };

  it("feeds the footer's logos, even while the section is hidden, without unsafe links", async () => {
    const footer = async () => {
      vi.resetModules();
      return (await import("@/features/site-pages/api/get-footer-associations")).getFooterAssociations();
    };
    fetchMock.mockResolvedValueOnce(reply({}, 404));
    expect((await footer()).map(({ name }) => name)).toEqual(["Government of Nepal", "Nepal Mountaineering Association", "Nepal Tourism Board", "Trekking Agencies’ Association of Nepal", "Tripadvisor"]);

    const content = structuredClone(await original());
    const section = content.sections.find(({ type }) => type === "associations")!;
    const logo = { name: "KEEP", image: "/images/logos/nma.webp", link: "https://keep.org.np", footer: "yes" };
    section.visible = false;
    section.data.items = [logo, { ...logo, link: "javascript:alert(1)" }, { ...logo, footer: "no" }, { ...logo, image: "" }];
    fetchMock.mockResolvedValueOnce(ok(content));
    expect((await footer()).map(({ link }) => link)).toEqual(["https://keep.org.np", ""]);

    section.data.items = [];
    fetchMock.mockResolvedValueOnce(ok(content));
    expect(await footer()).toEqual([]);
  });

  it("starts out the same on the website and in the API", async () => {
    const { readFile } = await import("node:fs/promises");
    for (const file of ["home-content.ts", "about-content.ts", "managing-director-content.ts", "permits-content.ts", "vehicles-content.ts", "page-content.types.ts"]) {
      const folder = file.endsWith("types.ts") ? ["types", "types"] : ["data", "content"];
      const [site, api] = await Promise.all([readFile(`src/features/site-pages/${folder[0]}/${file}`, "utf8"), readFile(`../backend/src/modules/site-page/${folder[1]}/${file}`, "utf8")]);
      expect(site, file).toBe(api);
    }
  });

  it("comes from the admin once published", async () => {
    fetchMock.mockResolvedValueOnce(reply({}, 404));
    expect((await load()).content).toEqual(await original());
    vi.resetModules();
    fetchMock.mockResolvedValueOnce(ok(await withHero({ heading: "New" })));
    expect(await load()).toMatchObject({ preview: null });
    vi.resetModules();
    fetchMock.mockResolvedValueOnce(ok(await withHero({ heading: "New" })));
    expect(heroOf(await load()).heading).toBe("New");
  });

  it("never falls back to the original text on the live site because of an outage", async () => {
    fetchMock.mockResolvedValueOnce(reply({}, 500));
    expect((await load()).content).toEqual(await original());
    vi.resetModules();
    vi.stubEnv("NEXT_PUBLIC_APP_ENV", "production");
    fetchMock.mockResolvedValueOnce(reply({}, 500));
    await expect(load()).rejects.toThrow("500");
  });

  it("shows a draft only to the holder of a pass", async () => {
    Object.assign(preview, { on: true, pass: "pass" });
    fetchMock.mockResolvedValueOnce(ok(await withHero({ heading: "Draft" })));
    const draft = await load();
    expect([draft.preview, heroOf(draft).heading]).toEqual(["draft", "Draft"]);
    expect(fetchMock.mock.lastCall?.[1]).toMatchObject({ cache: "no-store", headers: { "x-preview-token": "pass" } });

    vi.resetModules();
    fetchMock.mockResolvedValueOnce(reply({}, 401)).mockResolvedValueOnce(reply({}, 404));
    expect((await load()).preview).toBe("expired");
  });

  it("a pass for one page doesn't open another, nor is it replaced by it", async () => {
    vi.doMock("next/headers", () => ({
      draftMode: async () => ({ isEnabled: true }),
      cookies: async () => ({ get: (name: string) => (name === "langtang-preview-about" ? { value: "about-pass" } : undefined) }),
    }));
    const { getSitePage } = await import("@/features/site-pages/api/get-page-content");
    const { aboutContent } = await import("@/features/site-pages/data/about-content");
    fetchMock.mockResolvedValueOnce(ok(aboutContent));
    expect((await getSitePage("about")).preview).toBe("draft");
    expect(String(fetchMock.mock.lastCall?.[0])).toContain("/site-pages/about/preview");
    fetchMock.mockResolvedValueOnce(reply({}, 404));
    expect((await getSitePage("home")).preview).toBe("expired");
    expect(JSON.stringify(fetchMock.mock.lastCall)).not.toContain("about-pass");
  });

  it.each(["permits-and-costs", "exclusive-vehicles"] as const)("keeps %s off the live site until it is published", async (key) => {
    const loadPage = async () => {
      vi.resetModules();
      return (await import("@/features/site-pages/api/get-page-content")).getApprovedPage(key);
    };
    fetchMock.mockImplementation(async () => reply({}, 404));
    const page = await loadPage();
    expect(page?.preview).toBeNull();
    vi.stubEnv("NEXT_PUBLIC_APP_ENV", "production");
    expect(await loadPage()).toBeNull();
    fetchMock.mockImplementation(async () => ok(page!.content));
    expect((await loadPage())?.content).toEqual(page!.content);
    // An outage keeps the last good page up instead of a "not found".
    fetchMock.mockImplementation(async () => reply({}, 500));
    await expect(loadPage()).rejects.toThrow("500");
    // The admin's preview works before that.
    Object.assign(preview, { on: true, pass: "pass" });
    fetchMock.mockImplementation(async () => ok(page!.content));
    expect((await loadPage())?.preview).toBe("draft");
  });

  it("reads lists written one per line", async () => {
    const { parseLabelledLines } = await import("@/lib/content/labelled-lines");
    expect(parseLabelledLines(" TIMS Card: NPR 2,000 (solo): cash\n\nNo name\r\nEntry:")).toEqual([{ label: "TIMS Card", text: "NPR 2,000 (solo): cash" }, { label: "", text: "No name" }, { label: "Entry", text: "" }]);
  });

  it("leaves out photos that would break the page, also those in a list", async () => {
    const { mergeContent } = await import("@/features/site-pages/lib/merge-content");
    const { aboutContent } = await import("@/features/site-pages/data/about-content");
    const saved = structuredClone(aboutContent);
    const dataOf = (content: PageContent, type: string) => content.sections.find((section) => section.type === type)!.data;
    dataOf(saved, "story").image2 = "https://evil.test/a.jpg";
    dataOf(saved, "timeline").items = [{ year: "1991", text: "Start", image: "https://evil.test/a.jpg" }, { year: "1998", text: "Next", image: "/images/about/timeline-1.webp" }];
    const merged = mergeContent(saved, aboutContent);
    expect(dataOf(merged, "story").image2).toBe("/images/about/trekker-hillside.webp");
    expect(dataOf(merged, "timeline").items).toEqual([{ year: "1991", text: "Start", image: "" }, { year: "1998", text: "Next", image: "/images/about/timeline-1.webp" }]);
  });

  it("copes with content from an older or newer API, and with addresses that would break the page", async () => {
    const { mergeContent } = await import("@/features/site-pages/lib/merge-content");
    const base = await original();
    const saved: PageContent = {
      seo: { title: "", description: "Mine" },
      sections: [
        { type: "hero", visible: true, data: { heading: "Hi", image: "https://evil.test/files/public/a.jpg" } },
        { type: "future", visible: true, data: {} },
        { type: "benefits", visible: false, data: { items: [{ title: "Only a title" }] } },
        { type: "cta", visible: true, data: { buttonLink: "javascript:alert(1)", secondButtonLink: "/team" } },
      ],
    };
    const merged = mergeContent(saved, base);
    expect(merged.seo).toEqual({ title: base.seo.title, description: "Mine" });
    expect(merged.sections.map(({ type }) => type)).toEqual(["hero", "benefits", ...base.sections.map(({ type }) => type).filter((type) => !["hero", "benefits", "cta"].includes(type)), "cta"]);
    expect(merged.sections[0]!.data).toEqual({ heading: "Hi", image: base.sections[0]!.data.image });
    expect(merged.sections[1]!.data.items).toEqual([{ icon: "", title: "Only a title", subtitle: "", text: "" }]);
    expect(merged.sections.at(-1)!.data).toMatchObject({ buttonLink: "/packages", secondButtonLink: "/team" });
  });
});

describe("company documents", () => {
  it("replaces the samples as soon as one real document is published", async () => {
    const { getCompanyDocuments } = await import("@/features/company-documents/api/get-company-documents");
    const items = [{ id: "1", title: "Licence", imageUrl: "https://api.test/files/public/a.jpg" }];
    fetchMock.mockResolvedValueOnce(ok({ items, meta: {} }));
    expect(await getCompanyDocuments()).toEqual(items);
    expect(String(fetchMock.mock.lastCall?.[0])).toContain("type=DOCUMENT");
  });
});

describe("trek albums", () => {
  it("replace the samples once staff publish one, whose place, month and notes may be missing", async () => {
    const { getAlbums } = await import("@/features/albums/api/get-albums");
    const photos = [{ url: "https://api.test/files/public/trek-albums/a.jpg", caption: null }];
    fetchMock.mockResolvedValueOnce(ok({ items: [{ id: "1", name: "Elena", country: null, trekName: "Langtang", trekMonth: null, story: "Yaks.", photos }], meta: {} }));
    expect(await getAlbums()).toEqual([
      { id: "1", author: "Elena", country: null, trek: "Langtang", date: null, story: "Yaks.", photos: [{ src: photos[0]!.url, caption: null }] },
    ]);
  });
});

describe("testimonials", () => {
  it("turns stored YouTube links into videos and skips anything else", async () => {
    const { getVideoTestimonials } = await import("@/features/testimonials/api/get-testimonials");
    const item = { name: "Ana", role: "Spain", photoUrl: null, rating: null, quote: null };
    fetchMock.mockResolvedValueOnce(
      ok({
        items: [
          { ...item, id: "1", videoUrl: "https://www.youtube.com/watch?v=M7lc1UVf-VE" },
          { ...item, id: "2", videoUrl: "https://www.youtube.com/shorts/M7lc1UVf-VE" },
          { ...item, id: "3", videoUrl: "https://evil.test/x" },
        ],
        meta: {},
      }),
    );
    expect((await getVideoTestimonials()).map(({ id, youtubeId, isPortrait }) => [id, youtubeId, isPortrait])).toEqual([
      ["1", "M7lc1UVf-VE", false],
      ["2", "M7lc1UVf-VE", true],
    ]);
  });
});

describe("destinations", () => {
  it("uses the built-in photo until one is uploaded, and the built-in list only when the API is down", async () => {
    const { getDestinations } = await import("@/features/destinations/api/get-destinations");
    const items = [
      { slug: "nepal", name: "Nepal", tagline: null, imageUrl: null },
      { slug: "india", name: "India", tagline: "New", imageUrl: null },
    ];
    fetchMock.mockResolvedValueOnce(ok({ items, meta: {} }));
    expect(await getDestinations()).toEqual([
      { slug: "nepal", name: "Nepal", tagline: "", image: "/images/home/destination-nepal.webp" },
      { slug: "india", name: "India", tagline: "New", image: null },
    ]);

    fetchMock.mockResolvedValueOnce(ok({ items: [], meta: {} }));
    expect(await getDestinations()).toEqual([]);

    fetchMock.mockRejectedValueOnce(new Error("offline"));
    expect(await getDestinations()).toHaveLength(3);
  });
});

describe("pages written in the admin", () => {
  it.each(["privacy-policy", "travel-insurance"] as const)("shows the %s draft only while the site is being built", async (slug) => {
    fetchMock.mockResolvedValueOnce(reply({}, 404));
    const draft = await (await import("@/features/pages/api/get-page")).getContentPage(slug);
    expect(String(fetchMock.mock.lastCall?.[0])).toMatch(new RegExp(`/pages/${slug}$`));
    expect(draft?.headings.length).toBeGreaterThan(2);
    // The insurance design was written for another company.
    expect(draft?.html).not.toMatch(/Age of Himalayas/i);

    vi.resetModules();
    vi.stubEnv("NEXT_PUBLIC_APP_ENV", "production");
    fetchMock.mockResolvedValueOnce(reply({}, 404));
    expect(await (await import("@/features/pages/api/get-page")).getContentPage(slug)).toBeNull();
  });

  const load = async () => (await import("@/features/pages/api/get-page")).getContentPage("terms-and-conditions");
  const page = (content: string | null) => ok({ title: "Our Terms", content, meta: null });

  it("come from the admin, cleaned and with a link for each heading", async () => {
    fetchMock.mockResolvedValueOnce(page("<h2>Deposit</h2><p>20%</p><script>alert(1)</script>"));
    expect(await load()).toMatchObject({ title: "Our Terms", html: '<h2 id="deposit">Deposit</h2><p>20%</p>', headings: [{ id: "deposit", text: "Deposit" }] });
    expect(String(fetchMock.mock.lastCall?.[0])).toMatch(/\/pages\/terms-and-conditions$/);
  });

  it("show the draft while the site is being built, and never on the live site", async () => {
    fetchMock.mockResolvedValueOnce(reply({}, 404));
    expect((await load())?.headings.length).toBeGreaterThan(20);

    vi.resetModules();
    vi.stubEnv("NEXT_PUBLIC_APP_ENV", "production");
    fetchMock.mockResolvedValueOnce(reply({}, 404));
    expect(await load()).toBeNull();
    fetchMock.mockResolvedValueOnce(page("<p></p>"));
    expect(await load()).toBeNull();
    // An outage must not replace the published page with a "not found".
    fetchMock.mockResolvedValueOnce(reply({}, 500));
    await expect(load()).rejects.toThrow("500");
  });
});

describe("packages", () => {
  const item = (slug: string, isFeatured = false) => ({
    slug, name: slug, imageUrl: null, price: 690.5, durationDays: 7, seasons: ["APR_MAY"], isFeatured,
    destination: { slug: "nepal", name: "Nepal" }, activity: { slug: "trekking", name: "Trekking" },
  });

  it("loads every page of the list, and shows no reviews until there are real ones", async () => {
    const { getPackages } = await import("@/features/packages/api/get-packages");
    fetchMock.mockResolvedValueOnce(ok({ items: [item("a")], meta: { totalPages: 2 } }));
    fetchMock.mockResolvedValueOnce(ok({ items: [item("b")], meta: { totalPages: 2 } }));
    const packages = await getPackages();
    expect(packages.map(({ slug }) => slug)).toEqual(["a", "b"]);
    expect(packages[0]).toMatchObject({ days: 7, price: 690.5, seasons: ["Apr-May"], image: null });
    expect(packages[0]).not.toHaveProperty("reviews");
    expect(String(fetchMock.mock.lastCall?.[0])).toContain("page=2");
  });

  it("pins the ones placed on the map, with samples only until there is one and never on the live site", async () => {
    const reply = (...items: object[]) => fetchMock.mockResolvedValueOnce(ok({ items, meta: { totalPages: 1 } }));
    const load = async () => (await import("@/features/regions/api/get-map-treks")).getMapTreks();
    reply({ ...item("abc"), mapLocation: { region: "annapurna", latitude: 28.53, longitude: 83.878 } }, { ...item("tibet"), mapLocation: null });
    expect(await load()).toEqual([{ slug: "abc", name: "abc", days: 7, price: 690.5, region: "annapurna", x: expect.closeTo(688.1, 0), y: expect.closeTo(409.7, 0) }]);
    reply({ ...item("tibet"), mapLocation: null });
    expect((await load()).length).toBeGreaterThan(1);

    vi.resetModules();
    vi.stubEnv("NEXT_PUBLIC_APP_ENV", "production");
    reply({ ...item("tibet"), mapLocation: null });
    expect(await load()).toEqual([]);
  });

  it("features the ticked ones, or the first twelve until any are ticked", async () => {
    const { getFeaturedPackages } = await import("@/features/packages/api/get-packages");
    fetchMock.mockResolvedValueOnce(ok({ items: [item("a"), item("b", true)], meta: { totalPages: 1 } }));
    expect((await getFeaturedPackages()).map(({ slug }) => slug)).toEqual(["b"]);
    fetchMock.mockResolvedValueOnce(ok({ items: Array.from({ length: 15 }, (_, i) => item(`p${i}`)), meta: { totalPages: 1 } }));
    expect(await getFeaturedPackages()).toHaveLength(12);
  });

  it("filters by every field at once, with no gaps between the ranges", async () => {
    const { filterPackages, priceRanges, durationRanges } = await import("@/features/packages/lib/filter-packages");
    const { samplePackages } = await import("@/features/packages/data/sample-packages");
    const none = { destination: "", price: "", duration: "", activity: "" };
    const base = samplePackages[0]!;

    expect(filterPackages(samplePackages, none)).toHaveLength(samplePackages.length);
    expect(filterPackages(samplePackages, { ...none, price: "made-up" })).toHaveLength(samplePackages.length);
    expect(filterPackages(samplePackages, { destination: "tibet", price: "2000-plus", duration: "11-15", activity: "trekking" }).map(({ slug }) => slug)).toEqual(["mount-kailash"]);
    for (const price of [1, 499.99, 500, 999.5, 1000, 1999.99, 2000]) {
      expect(priceRanges.filter(({ value }) => filterPackages([{ ...base, price }], { ...none, price: value }).length), String(price)).toHaveLength(1);
    }
    for (const days of [1, 5, 6, 10, 11, 15, 16, 40]) {
      expect(durationRanges.filter(({ value }) => filterPackages([{ ...base, days }], { ...none, duration: value }).length), String(days)).toHaveLength(1);
    }
  });
});

describe("package details", () => {
  const stay = { name: "", walk: "", description: "", amenities: [], highlights: [], photos: [{ url: "https://api.test/a.jpg", caption: "" }] };
  const details = {
    headline: "", overview: "Text", highlights: [], maxAltitude: 4984, grade: "", startsAndEnds: "", groupSize: "", itineraryIntro: "",
    itinerary: [{ title: "Trek", description: "", accommodation: "Tea house", meals: "", maxAltitude: 3870 }],
    included: [], excluded: [], departuresIntro: "", information: [],
  };
  const stops = [
    { name: "A", altitude: 1500, day: 1, x: 0, y: 0, label: "above", stay },
    { name: "B", altitude: 4984, day: 2, x: 50, y: 100, label: "right", stay },
  ];
  const trek = { id: "p1", slug: "loop", name: "Loop", image: null, days: 7, price: 690, mapLocation: null, weather: null, destination: { slug: "n", name: "N" }, activity: { slug: "t", name: "T" }, seasons: [], isFeatured: false, imageAlt: "", metaTitle: "", metaDescription: "" };
  const load = async () => (await import("@/features/packages/api/get-package-details")).getPackageDetails(trek);

  it("come from the admin for a real package, never from the sample", async () => {
    fetchMock.mockResolvedValueOnce(ok({ details, route: { returnsToStart: false, stops }, departures: [{ startDate: "2027-02-25", price: 650, spotsLeft: 3 }] }));
    const result = await load();
    expect(result?.itinerary[0]?.facts).toEqual(["Accommodation: Tea house", "Max. Altitude: 3,870m"]);
    expect(result?.departures[0]?.endDate).toBe("2027-03-03");
    expect(result?.route?.stops.map(({ x, y, isHighest }) => [x, y, isHighest])).toEqual([[0, 0, false], [436, 468, true]]);

    fetchMock.mockResolvedValueOnce(ok({ details: null, route: null, departures: [] }));
    expect(await load()).toMatchObject({ route: null, itinerary: [], maxAltitude: null, groupPrices: [], tripMaps: [], knowBefore: [], packing: { intro: "", categories: [] }, faqs: [] });

    fetchMock.mockRejectedValueOnce(new Error("offline"));
    expect(await load()).toBeNull();
  });

  it("have a table of days once one has a distance or a time", async () => {
    const plain = details.itinerary[0]!;
    const answered = (itinerary: object[]) => ok({ details: { ...details, itinerary }, route: null, departures: [] });
    fetchMock.mockResolvedValueOnce(answered([plain]));
    expect((await load())!.glance).toEqual([]);
    fetchMock.mockResolvedValueOnce(answered([plain, { ...plain, route: "A to B", distance: "9 km", duration: "", sleepAltitude: 3000 }]));
    expect((await load())!.glance).toEqual([
      { day: 1, route: "Trek", distance: "", duration: "", maxAltitude: 3870, sleepAltitude: null },
      { day: 2, route: "A to B", distance: "9 km", duration: "", maxAltitude: 3870, sleepAltitude: 3000 },
    ]);
  });

  it("draw altitudes between round numbers", async () => {
    const { altitudeScale } = await import("@/features/packages/lib/altitude-scale");
    expect(altitudeScale([1300, 3210])).toEqual({ low: 1000, high: 3500, ticks: [1000, 1500, 2000, 2500, 3000, 3500] });
    expect(altitudeScale([1400, 1400])).toEqual({ low: 1400, high: 1600, ticks: [1400, 1500, 1600] });
    for (const altitudes of [[190, 1400], [0, 8848], [1400, 5545]]) {
      const { low, high, ticks } = altitudeScale(altitudes);
      expect(low).toBeLessThanOrEqual(altitudes[0]!);
      expect(high).toBeGreaterThanOrEqual(altitudes[1]!);
      expect(ticks.length).toBeLessThanOrEqual(7);
    }
  });

  it("show the add-on trips that still exist, and don't repeat them as related", async () => {
    const { getAddOnPackages, getRelatedPackages } = await import("@/features/packages/api/get-package-details");
    const { samplePackages } = await import("@/features/packages/data/sample-packages");
    fetchMock.mockRejectedValue(new Error("offline"));
    const item = samplePackages[0]!;
    const addOns = await getAddOnPackages(item, { packageIds: ["druk-path", "deleted", item.id, "chitwan-safari"], descriptions: { "chitwan-safari": "Rhinos by jeep" } });
    expect(addOns.map(({ slug }) => slug)).toEqual(["druk-path", "chitwan-safari"]);
    // Without a description of its own, a trip shows its headline.
    expect(addOns.map(({ description }) => description)).toEqual(["The essence of Everest without extreme altitude", "Rhinos by jeep"]);
    const alike = (await getRelatedPackages(item))[0]!;
    expect((await getRelatedPackages(item, [alike])).map(({ slug }) => slug)).not.toContain(alike.slug);
    fetchMock.mockReset();
  });

  it("have a packing list and questions only when some were written, with safe text", async () => {
    const { packageSections } = await import("@/features/packages/lib/package-sections");
    const answered = (extra: object) => ok({ details: { ...details, ...extra }, route: null, departures: [] });
    // Saved before there were questions.
    fetchMock.mockResolvedValueOnce(answered({}));
    const before = (await load())!;
    expect(before.faqs).toEqual([]);
    expect(packageSections(before).map(({ id }) => id)).not.toContain("faqs");
    expect(packageSections(before).map(({ id }) => id)).not.toContain("packing");

    fetchMock.mockResolvedValueOnce(answered({ knowBefore: [{ title: "Permits", text: '<h2 id="overview" onclick="x()">Cost</h2><table><tbody><tr><td>NPR 3,000</td></tr></tbody></table><script>alert(1)</script>' }], packing: { intro: "Light", categories: [{ title: "Gear", items: ['<strong onclick="x()">Poles</strong>'] }] }, faqs: [{ title: "Booking", items: [{ question: "When?", answer: '<p onclick="x()">Early<script>alert(1)</script></p>' }] }] }));
    const after = (await load())!;
    expect(after.faqs).toEqual([{ title: "Booking", items: [{ question: "When?", answer: "<p>Early</p>" }] }]);
    expect(after.knowBefore).toEqual([{ title: "Permits", text: "<h3>Cost</h3><table><tbody><tr><td>NPR 3,000</td></tr></tbody></table>" }]);
    expect(after.packing).toEqual({ intro: "<p>Light</p>", categories: [{ title: "Gear", items: ["<strong>Poles</strong>"] }] });
    expect(packageSections(after).slice(-3)).toEqual([{ id: "know-before", label: "Know Before You Go" }, { id: "packing", label: "Packing List" }, { id: "faqs", label: "FAQs" }]);
  });

  it("feed the home page's departures", async () => {
    const { getDepartures } = await import("@/features/departures/api/get-departures");
    fetchMock.mockResolvedValueOnce(ok([{ id: "1", startDate: "2027-12-28", price: 650, spotsLeft: 3, package: { slug: "loop", name: "Loop", durationDays: 7 } }]));
    expect(await getDepartures()).toEqual([{ id: "1", tripSlug: "loop", tripName: "Loop", days: 7, startDate: "2027-12-28", endDate: "2028-01-03", price: 650, spotsLeft: 3 }]);
  });
});

describe("texts written in the admin's smaller editor", () => {
  it("keep paragraphs, lists and links, and drop everything unsafe", async () => {
    const { toRichHtml } = await import("@/lib/content/rich-text");
    expect(toRichHtml('<h2 style="color:red">Hi</h2><p onclick="x()"><strong>Bold</strong> <img src="x" onerror="x()"><script>alert(1)</script></p><ul><li>One</li></ul>')).toBe("<p>Hi</p><p><strong>Bold</strong> </p><ul><li>One</li></ul>");
    expect(toRichHtml('<p><a href="javascript:alert(1)">bad</a><a target="_blank" href="/team">ours</a></p>')).toBe('<p><a rel="noopener noreferrer">bad</a><a href="/team">ours</a></p>');
  });

  it("also show plain text from before there was an editor", async () => {
    const { toRichHtml, toRichItem } = await import("@/lib/content/rich-text");
    expect(toRichItem("Food & lodging < 5 nights")).toBe("Food &amp; lodging &lt; 5 nights");
    expect(toRichItem('<strong onclick="x()">All</strong> permits &amp; <a href="/team">guides</a><p>x</p><img src="x" onerror="x()">')).toBe('<strong>All</strong> permits &amp; <a href="/team">guides</a>x');
    expect(toRichItem('<img src=x onerror="x()">')).not.toContain("<");
    expect(toRichHtml("Below 5 < 6 & up\nnext line\n\nSecond")).toBe("<p>Below 5 &lt; 6 &amp; up<br />next line</p><p>Second</p>");
    for (const empty of [null, "", "  ", "<p></p>", "<p>&nbsp;</p>"]) expect(toRichHtml(empty)).toBe("");
  });
});

describe("blog", () => {
  const item = (slug: string, isFeatured = false) => ({
    slug, title: slug, abstract: null, blogDate: "2026-07-10T00:00:00.000Z", imageUrl: null, readingMinutes: 3, isFeatured, categories: [{ title: "Guides" }],
  });

  it("puts featured posts first on the home page", async () => {
    const { getLatestBlogs } = await import("@/features/blogs/api/get-blogs");
    fetchMock.mockResolvedValueOnce(ok({ items: [item("a"), item("b"), item("c", true)], meta: { totalPages: 1 } }));
    expect((await getLatestBlogs(2)).map(({ slug }) => slug)).toEqual(["c", "a"]);
  });

  it("tells a missing post from an API that is down", async () => {
    const { getBlogArticle } = await import("@/features/blogs/api/get-blogs");
    const list = () => ok({ items: [item("a")], meta: { totalPages: 1 } });
    fetchMock.mockResolvedValueOnce(list()).mockResolvedValueOnce(reply({}, 404));
    expect(await getBlogArticle("gone")).toBeNull();
    fetchMock.mockResolvedValueOnce(list()).mockResolvedValueOnce(reply({}, 500));
    await expect(getBlogArticle("gone")).rejects.toThrow("500");
  });

  it("removes unsafe HTML, and lists the main headings with ids that never clash", async () => {
    const { prepareArticle } = await import("@/lib/content/article-html");
    const { html, headings } = prepareArticle(
      '<h1 style="text-align: center">Tips &amp; tricks</h1><h2>Main</h2><h2><strong>Main</strong></h2><h2> </h2><script>alert(1)</script>' +
        '<p onclick="x()" style="color: #ff0000; position: fixed">Hi</p><a href="javascript:alert(1)">bad</a><img src="data:image/svg+xml,x"><iframe src="https://evil.test"></iframe>' +
        '<a target="_blank" rel="nofollow" href="/packages">ours</a><a target="_blank" href="https://x.test">theirs</a>',
    );
    expect(headings).toEqual([{ id: "tips-tricks", text: "Tips & tricks" }, { id: "main-2", text: "Main" }, { id: "main-3", text: "Main" }]);
    expect(html).toContain('<h2 id="tips-tricks" style="text-align:center">Tips &amp; tricks</h2>');
    expect(html).toContain('<p style="color:#ff0000">Hi</p>');
    expect(html).toContain('<a href="/packages">ours</a><a href="https://x.test" target="_blank" rel="noopener noreferrer">theirs</a>');
    expect(html).not.toMatch(/script|onclick|position|data:|iframe|<h1/);
  });

  it("filters, searches, sorts and pages the list", async () => {
    const { browsePosts, countCategories, pageNumbers } = await import("@/features/blogs/lib/browse-posts");
    const { samplePosts } = await import("@/features/blogs/data/sample-posts");
    const all = { category: "", search: "", sort: "newest" as const };
    expect(countCategories(samplePosts)[0]).toEqual({ key: "trekking-guides", name: "Trekking Guides", count: 4 });
    expect(browsePosts(samplePosts, { ...all, category: "permits-costs" })).toHaveLength(2);
    expect(browsePosts(samplePosts, { ...all, search: " LANGTANG quiet " }).map(({ title }) => title)).toEqual(["Finding quiet trails in the Langtang valley"]);
    expect(browsePosts(samplePosts, { ...all, sort: "oldest" })[0]).toBe(samplePosts.at(-1));
    expect(pageNumbers(2, 10)).toEqual([1, 2, 3, null, 10]);
    expect(pageNumbers(1, 10)).toEqual([1, 2, 3, null, 10]);
    expect(pageNumbers(5, 10)).toEqual([1, null, 4, 5, 6, null, 10]);
    expect(pageNumbers(4, 5)).toEqual([1, 2, 3, 4, 5]);
    expect(pageNumbers(1, 1)).toEqual([1]);
  });
});

describe("navigation", () => {
  it("uses the admin menu, and the built-in one when it is empty or the API is down", async () => {
    const { getNavigation } = await import("@/features/navigation/api/get-navigation");
    const { defaultNavigation } = await import("@/config/navigation");

    fetchMock.mockResolvedValueOnce(
      ok([
        { label: "Treks", isExternal: false, externalLink: null, urlSegment: "treks", children: [] },
        { label: "Shop", isExternal: true, externalLink: "https://shop.test", urlSegment: null, children: [] },
      ]),
    );
    expect((await getNavigation()).map((link) => link.href)).toEqual(["/treks", "https://shop.test"]);

    fetchMock.mockResolvedValueOnce(ok([]));
    expect(await getNavigation()).toBe(defaultNavigation);

    fetchMock.mockResolvedValueOnce(reply({}, 500));
    expect(await getNavigation()).toBe(defaultNavigation);
  });
});

describe("site settings", () => {
  it("shows the design's contact details only while the site is being built", async () => {
    fetchMock.mockResolvedValueOnce(ok({ phone: "123" }));
    const { getSiteSettings } = await import("@/features/site-settings/api/get-site-settings");
    expect(await getSiteSettings()).toMatchObject({ phone: "123", email: "info@langtangtreks.com" });
  });

  it("leaves out blank values and links that are not https", async () => {
    vi.stubEnv("NEXT_PUBLIC_APP_ENV", "production");
    const { getSiteSettings } = await import("@/features/site-settings/api/get-site-settings");
    fetchMock.mockResolvedValueOnce(ok({ email: " hi@test.dev ", phone: "", facebook: "https://fb.test", twitter: "javascript:alert(1)" }));
    expect(await getSiteSettings()).toEqual({
      email: "hi@test.dev",
      phone: undefined,
      address: undefined,
      openingHours: undefined,
      socialLinks: [{ label: "Facebook", href: "https://fb.test" }],
    });
  });
});

describe("weather", () => {
  it("labels each place, and returns nothing when the service fails", async () => {
    const { getWeather } = await import("@/features/weather/api/get-weather");
    const kathmandu = { place: "Kathmandu", latitude: 27.7172, longitude: 85.324, elevation: 1400 };
    fetchMock.mockResolvedValueOnce(reply([{ current: { temperature_2m: -9.6, weather_code: 73, is_day: 0 } }]));
    expect(await getWeather([kathmandu])).toEqual([{ place: "Kathmandu", temperature: -10, isDay: false, kind: "snow", label: "Snow" }]);

    fetchMock.mockResolvedValueOnce(reply({}, 429));
    expect(await getWeather([kathmandu])).toEqual([]);
  });
});

describe("exchange rates", () => {
  const rate = (iso3: string, unit: number, buy: string) => ({ currency: { iso3, unit }, buy });

  it("are the latest published ones for one unit, and none when the service fails", async () => {
    const { getExchangeRates } = await import("@/features/exchange-rates/api/get-exchange-rates");
    const payload = [
      { date: "2026-12-28", rates: [rate("USD", 1, "148.00")] },
      { date: "2026-12-29", rates: [rate("INR", 100, "160.00"), rate("CHF", 1, "172.63"), rate("USD", 1, "149.30")] },
      { date: "2026-12-30", rates: [] },
    ];
    fetchMock.mockResolvedValueOnce(reply({ data: { payload } }));
    expect(await getExchangeRates()).toEqual([
      { code: "USD", name: "US Dollar", rate: 149.3 },
      { code: "INR", name: "Indian Rupee", rate: 1.6 },
    ]);

    fetchMock.mockResolvedValueOnce(reply({}, 503));
    expect(await getExchangeRates()).toEqual([]);
    fetchMock.mockResolvedValueOnce(reply({ data: null }));
    expect(await getExchangeRates()).toEqual([]);
  });
});

describe("search engine texts of a fixed page", () => {
  it("come from the admin, each empty part from the website", async () => {
    const { fixedPageMetadata } = await import("@/lib/seo/page-metadata");
    fetchMock.mockResolvedValueOnce(ok([{ path: "/team", metaTitle: "Our guides", metaDescription: null }]));
    expect(await fixedPageMetadata("/team")).toEqual({ title: "Our guides", description: expect.stringContaining("Meet the guides") });
    fetchMock.mockRejectedValueOnce(new Error("offline"));
    expect(await fixedPageMetadata("/team")).toMatchObject({ title: "Our Team" });
  });
});

describe("Google's codes in the settings", () => {
  it("are used only when they look right", async () => {
    const { getSiteSettings } = await import("@/features/site-settings/api/get-site-settings");
    fetchMock.mockResolvedValueOnce(ok({ google_analytics_id: "G-AB12CD34EF", google_site_verification: '<meta name="google-site-verification" content="abc_DEF-1234567890" />' }));
    expect(await getSiteSettings()).toMatchObject({ googleAnalyticsId: "G-AB12CD34EF", googleVerification: "abc_DEF-1234567890" });
    fetchMock.mockResolvedValueOnce(ok({ google_analytics_id: '");alert(1)//', google_site_verification: "<script>" }));
    const settings = await getSiteSettings();
    for (const key of ["googleAnalyticsId", "googleVerification"]) expect(settings).not.toHaveProperty(key);
  });
});

describe("regions", () => {
  it("list the packages placed in them", async () => {
    const { getRegions, getRegionsWithPackages } = await import("@/features/regions/api/get-regions");
    fetchMock.mockRejectedValue(new Error("offline"));
    expect((await getRegions()).find(({ slug }) => slug === "mustang")?.packages.map(({ slug }) => slug)).toEqual(["upper-mustang"]);
    const regions = await getRegionsWithPackages();
    expect(regions.map(({ slug }) => slug)).not.toContain("humla");
    expect(regions[0]!.packages.length).toBeGreaterThanOrEqual(regions.at(-1)!.packages.length);
  });
});

describe("an address without a page", () => {
  /** Next's functions end the page by throwing; the digest says how. */
  const open = async (path: string) => {
    const { redirectOrNotFound } = await import("@/lib/seo/redirect-or-not-found");
    return redirectOrNotFound(path).catch((error: Error & { digest?: string }) => error.digest ?? error.message);
  };

  it("leads on to where the admin's Redirects send it", async () => {
    fetchMock.mockResolvedValueOnce(ok({ destination: "/packages/new", isPermanent: true }));
    expect(await open("/packages/old & gone")).toMatch(/^NEXT_REDIRECT;replace;\/packages\/new;308/);
    expect(fetchMock.mock.calls[0]?.[0]).toMatch(/\/redirects\/resolve\?path=%2Fpackages%2Fold%20%26%20gone$/);
    fetchMock.mockResolvedValueOnce(ok({ destination: "https://example.com/", isPermanent: false }));
    expect(await open("/sale")).toMatch(/^NEXT_REDIRECT;replace;https:\/\/example\.com\/;307/);
  });

  it("is not found when there is no redirect, but never on the live site just because the API is down", async () => {
    fetchMock.mockResolvedValueOnce(ok(null));
    expect(await open("/nope")).toMatch(/404/);
    fetchMock.mockRejectedValueOnce(new Error("offline"));
    expect(await open("/nope")).toMatch(/404/);

    vi.resetModules();
    vi.stubEnv("NEXT_PUBLIC_APP_ENV", "production");
    fetchMock.mockResolvedValueOnce(ok(null));
    expect(await open("/nope")).toMatch(/404/);
    fetchMock.mockRejectedValueOnce(new Error("offline"));
    expect(await open("/nope")).toBe("offline");
  });
});

describe("what search engines read about a trip", () => {
  const item = {
    id: "p1", slug: "loop", name: "Loop", image: "/a.jpg", imageAlt: "", metaTitle: "", metaDescription: "", days: 7, price: 690, mapLocation: null, weather: null,
    destination: { slug: "n", name: "Nepal" }, activity: { slug: "t", name: "Trekking" }, seasons: [], isFeatured: false,
  };

  it("has its price, length, days and dates, and only real ratings", async () => {
    const { tripJsonLd } = await import("@/lib/seo/structured-data");
    const review = { id: "1", authorName: "A", quote: "Good", rating: null } as never;
    const plain = tripJsonLd({ item, description: "Text", itinerary: [], departures: [], from: 690, reviews: [review] });
    expect(plain.offers).toMatchObject({ "@type": "Offer", price: 690, priceCurrency: "USD" });
    expect(plain.image).toMatch(/^https?:\/\/.+\/a\.jpg$/);
    for (const part of ["itinerary", "subTrip", "aggregateRating"]) expect(plain).not.toHaveProperty(part);

    const departure = { startDate: "2027-04-01", endDate: "2027-04-07", price: 750, hasOwnPrice: true, spotsLeft: 0 };
    const full = tripJsonLd({
      item, description: "Text", from: 600, departures: [departure],
      itinerary: [{ title: "Drive", description: "", facts: [] }, { title: "Walk", description: "", facts: [] }],
      reviews: [{ ...(review as object), rating: 5 }, { ...(review as object), rating: 4 }] as never,
    });
    expect(full).toMatchObject({
      offers: { "@type": "AggregateOffer", lowPrice: 600, highPrice: 750 },
      itinerary: { numberOfItems: 2, itemListElement: [{ position: 1, name: "Drive" }, { position: 2, name: "Walk" }] },
      subTrip: [{ departureTime: "2027-04-01", arrivalTime: "2027-04-07", offers: { price: 750, availability: "https://schema.org/SoldOut" } }],
      aggregateRating: { ratingValue: "4.5", ratingCount: 2 },
    });
  });

  it("takes its description from the start of the overview", async () => {
    const { searchDescription } = await import("@/lib/seo/search-description");
    expect(searchDescription("<p>Tea &amp; <strong>views</strong>.</p><ul><li>Seven days</li></ul>")).toBe("Tea & views. Seven days");
    expect(searchDescription("")).toBe("");
    const cut = searchDescription(`<p>${"mountain ".repeat(40)}</p>`);
    expect(cut.length).toBeLessThanOrEqual(161);
    expect(cut).toMatch(/mountain…$/);
  });
});

describe("the home page's weather", () => {
  it("starts with the places ticked in the packages, then others, each place once", async () => {
    const { getHomeWeather } = await import("@/features/weather/api/get-home-weather");
    const weather = (place: string, showOnHome = true) => ({ place, latitude: 28, longitude: 85, elevation: 3000, showOnHome });
    const trek = { name: "Trek", imageUrl: null, price: 1, durationDays: 1, seasons: [], isFeatured: false, mapLocation: null, destination: {}, activity: {} };
    const items = [weather("Tsergo Ri"), null, weather("Hidden Hill", false), weather("kathmandu"), weather("Tsergo Ri")].map((value, id) => ({ ...trek, id: String(id), slug: String(id), weather: value }));
    fetchMock.mockImplementation(async (input) => {
      const url = new URL(String(input));
      if (!url.hostname.endsWith("open-meteo.com")) return ok({ items, meta: { totalPages: 1 } });
      const count = url.searchParams.get("latitude")!.split(",").length;
      return reply(Array.from({ length: count }, () => ({ current: { temperature_2m: 4.6, weather_code: 0, is_day: 1 } })));
    });

    const names = (await getHomeWeather()).map(({ place }) => place);
    expect(names.slice(0, 2)).toEqual(["Tsergo Ri", "kathmandu"]);
    expect(names).toHaveLength(12);
    expect(new Set(names.map((name) => name.toLowerCase())).size).toBe(12);
    expect(names).not.toContain("Hidden Hill");

    fetchMock.mockRejectedValue(new Error("offline"));
    expect(await getHomeWeather()).toEqual([]);
  });
});
