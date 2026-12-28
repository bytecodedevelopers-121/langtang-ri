import { describe, expect, it } from "vitest";
import { loopOffset } from "./useRotator";

describe("loopOffset", () => {
  it("places neighbours either side of the active item, wrapping round", () => {
    expect([0, 1, 2].map((item) => loopOffset(item, 1, 3))).toEqual([-1, 0, 1]);
    expect([0, 1, 2].map((item) => loopOffset(item, 0, 3))).toEqual([0, 1, -1]);
    expect([0, 1, 2, 3, 4].map((item) => loopOffset(item, 4, 5))).toEqual([1, 2, -2, -1, 0]);
  });
});
