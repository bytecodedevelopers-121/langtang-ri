import { describe, expect, it } from "vitest";
import { fromItems, itemsField, toItems } from "./listItems";

describe("list points", () => {
  it("come back from the editor as they were", () => {
    const items = ["Food & lodging < 5 nights", "<strong>All</strong> permits &amp; fees", 'Ask <a href="/team">us</a>'];
    expect(toItems(fromItems(items))).toEqual(items);
    expect([fromItems([]), toItems("")]).toEqual(["", []]);
  });

  it("leave out empty ones", () => {
    expect(toItems("<ul><li><p>One</p></li><li><p></p></li><li><p>&nbsp;</p></li><li><p>Two&nbsp;</p></li></ul>")).toEqual(["One", "Two"]);
  });

  it("are limited in number and in visible length", () => {
    const passes = (items: string[]) => itemsField(2).safeParse(fromItems(items)).success;
    expect([passes(["a", "b"]), passes(["a", "b", "c"]), passes([`<strong>${"a".repeat(300)}</strong>`]), passes(["a".repeat(301)])]).toEqual([true, false, true, false]);
  });
});
