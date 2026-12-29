import { describe, expect, it } from "vitest";
import { addDays, departureStatus } from "./departureStatus";

describe("departureStatus", () => {
  const status = (spotsLeft: number, booked = 0, startDate = "2027-04-10") => departureStatus({ startDate, spotsLeft }, booked, "2027-01-01");

  it("follows the places left, and then the date", () => {
    expect([status(12), status(3, 7), status(3, 12), status(2), status(0, 12)]).toEqual(["open", "open", "almostFull", "almostFull", "full"]);
    expect([status(12, 0, "2026-12-31"), status(12, 0, "2027-01-01")]).toEqual(["completed", "open"]);
  });

  it("counts days across months and years", () => {
    expect([addDays("2027-02-27", 2), addDays("2027-12-31", 1)]).toEqual(["2027-03-01", "2028-01-01"]);
  });
});
