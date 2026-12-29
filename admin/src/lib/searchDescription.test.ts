import { describe, expect, it } from "vitest";
import { searchDescription } from "./searchDescription";

describe("searchDescription", () => {
  it("turns the start of a text into plain words", () => {
    expect(searchDescription("<p>Tea &amp; <strong>views</strong>.</p><ul><li>Seven days</li></ul>")).toBe("Tea & views. Seven days");
    expect(searchDescription("Plain text & more")).toBe("Plain text & more");
    for (const empty of [null, undefined, "", "<p></p>"]) expect(searchDescription(empty)).toBe("");
  });

  it("cuts a long one at a whole word", () => {
    const text = searchDescription(`<p>${"mountain ".repeat(40)}</p>`);
    expect(text.length).toBeLessThanOrEqual(161);
    expect(text).toMatch(/mountain…$/);
  });
});
