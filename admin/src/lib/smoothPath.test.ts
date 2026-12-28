import { describe, expect, it } from "vitest";
import { smoothPath } from "./smoothPath";

const points = [{ x: 0, y: 0 }, { x: 10, y: 0 }, { x: 10, y: 10 }];

describe("smoothPath", () => {
  it("draws nothing until there are two points", () => {
    expect(smoothPath([], true)).toBe("");
    expect(smoothPath(points.slice(0, 1), true)).toBe("");
  });

  it("passes through each point, and back to the first when closed", () => {
    expect(smoothPath(points, false).match(/C/g)).toHaveLength(2);
    expect(smoothPath(points, false)).toMatch(/ 10 10$/);
    expect(smoothPath(points, true).match(/C/g)).toHaveLength(3);
    expect(smoothPath(points, true)).toMatch(/ 0 0$/);
  });
});
