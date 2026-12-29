import { afterEach, describe, expect, it, vi } from "vitest";
import { getPackageReviews } from "./get-testimonials";

const review = { id: "1", name: "Asha", role: "Traveller", photoUrl: null, rating: 5, quote: "Lovely trek", videoUrl: null };

/** An API with these reviews of the Langtang trek, and these in total. */
function mockApi(ofLangtang: object[], all: object[]) {
  vi.stubGlobal("fetch", vi.fn(async (url: string) => {
    const slug = new URL(url).searchParams.get("package");
    const items = slug === null ? all : slug === "langtang" ? ofLangtang : [];
    return Response.json({ status: "success", message: "", data: { items } });
  }));
}

afterEach(() => vi.unstubAllGlobals());

describe("getPackageReviews", () => {
  it("gives only the reviews of that package", async () => {
    mockApi([review], [review]);
    expect((await getPackageReviews("langtang")).map(({ name }) => name)).toEqual(["Asha"]);
    expect(await getPackageReviews("everest")).toEqual([]);
  });

  it("shows samples only while there are no reviews at all", async () => {
    mockApi([], []);
    expect(await getPackageReviews("langtang")).toHaveLength(3);
  });
});
