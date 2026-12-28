import { describe, expect, it } from "vitest";
import { formatDate, formatMonth } from "./format";

describe("format", () => {
  it("formats dates without shifting the day by timezone", () => {
    expect(formatDate("2026-07-10")).toBe("Jul 10, 2026");
    expect(formatMonth("2027-07-01")).toBe("July 2027");
  });
});
