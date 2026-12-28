import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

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
      import("@/features/company-history/api/get-company-history").then((m) => m.getCompanyHistory()),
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

describe("company documents", () => {
  it("replaces the samples as soon as one real document is published", async () => {
    const { getCompanyDocuments } = await import("@/features/company-documents/api/get-company-documents");
    const items = [{ id: "1", title: "Licence", imageUrl: "https://api.test/files/public/a.jpg" }];
    fetchMock.mockResolvedValueOnce(ok({ items, meta: {} }));
    expect(await getCompanyDocuments()).toEqual(items);
    expect(String(fetchMock.mock.lastCall?.[0])).toContain("type=DOCUMENT");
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
    expect(await load()).toEqual([{ slug: "abc", name: "abc", days: 7, price: 690.5, region: "annapurna", x: expect.closeTo(688.7, 0), y: expect.closeTo(403.7, 0) }]);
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
    included: [], excluded: [], departuresIntro: "", mapImageUrl: null, information: [],
  };
  const stops = [
    { name: "A", altitude: 1500, day: 1, x: 0, y: 0, label: "above", stay },
    { name: "B", altitude: 4984, day: 2, x: 50, y: 100, label: "right", stay },
  ];
  const trek = { slug: "loop", name: "Loop", image: null, days: 7, price: 690, mapLocation: null, destination: { slug: "n", name: "N" }, activity: { slug: "t", name: "T" }, seasons: [], isFeatured: false };
  const load = async () => (await import("@/features/packages/api/get-package-details")).getPackageDetails(trek);

  it("come from the admin for a real package, never from the sample", async () => {
    fetchMock.mockResolvedValueOnce(ok({ details, route: { returnsToStart: false, stops }, departures: [{ startDate: "2027-02-25", price: 650, spotsLeft: 3 }] }));
    const result = await load();
    expect(result?.itinerary[0]?.facts).toEqual(["Accommodation: Tea house", "Max. Altitude: 3,870m"]);
    expect(result?.departures[0]?.endDate).toBe("2027-03-03");
    expect(result?.route?.stops.map(({ x, y, isHighest }) => [x, y, isHighest])).toEqual([[0, 0, false], [436, 468, true]]);

    fetchMock.mockResolvedValueOnce(ok({ details: null, route: null, departures: [] }));
    expect(await load()).toMatchObject({ route: null, itinerary: [], maxAltitude: null });

    fetchMock.mockRejectedValueOnce(new Error("offline"));
    expect(await load()).toBeNull();
  });

  it("feed the home page's departures", async () => {
    const { getDepartures } = await import("@/features/departures/api/get-departures");
    fetchMock.mockResolvedValueOnce(ok([{ id: "1", startDate: "2027-12-28", price: 650, spotsLeft: 3, package: { slug: "loop", name: "Loop", durationDays: 7 } }]));
    expect(await getDepartures()).toEqual([{ id: "1", tripSlug: "loop", tripName: "Loop", days: 7, startDate: "2027-12-28", endDate: "2028-01-03", price: 650, spotsLeft: 3 }]);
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
    const { prepareArticle } = await import("@/features/blogs/lib/article-html");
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
    fetchMock.mockResolvedValueOnce(reply([{ current: { temperature_2m: -9.6, weather_code: 73, is_day: 0 } }]));
    expect(await getWeather()).toEqual([{ place: "Kathmandu", temperature: -10, isDay: false, kind: "snow", label: "Snow" }]);

    fetchMock.mockResolvedValueOnce(reply({}, 429));
    expect(await getWeather()).toEqual([]);
  });
});
