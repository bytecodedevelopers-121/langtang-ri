import { AxiosError, type AxiosResponse } from "axios";
import { describe, expect, it } from "vitest";
import { getSaveErrorMessage } from "./apiError";

const refused = (data: unknown) => new AxiosError("", "", undefined, undefined, { status: 400, data } as AxiosResponse);

describe("getSaveErrorMessage", () => {
  it("names the fields the server refused, counting from 1", () => {
    const errors = [{ field: "itinerary.2.maxAltitude", message: "Too high" }, { field: "name", message: "Too long" }];
    expect(getSaveErrorMessage(refused({ message: "Validation failed", errors }))).toBe("Not saved. Itinerary 3, max altitude: Too high. Name: Too long.");
  });

  it("lists three at most", () => {
    const errors = Array.from({ length: 5 }, () => ({ field: "name", message: "Wrong" }));
    expect(getSaveErrorMessage(refused({ message: "", errors }))).toBe("Not saved. Name: Wrong. Name: Wrong. Name: Wrong. And 2 more.");
  });

  it("otherwise gives the server's own message", () => {
    expect(getSaveErrorMessage(refused({ message: "There is already a package with this name" }))).toBe("There is already a package with this name");
  });
});
