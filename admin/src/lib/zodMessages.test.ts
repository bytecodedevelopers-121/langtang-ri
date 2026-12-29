import { describe, expect, it } from "vitest";
import { z } from "zod";
import "./zodMessages";

const messageOf = (schema: z.ZodType, value: unknown) => schema.safeParse(value).error?.issues[0]?.message;

describe("messages for limits", () => {
  it("says them in plain words", () => {
    expect(messageOf(z.number().max(1_000_000), 2_000_000)).toBe("Must be 1,000,000 or less");
    expect(messageOf(z.number().positive(), 0)).toBe("Must be more than 0");
    expect(messageOf(z.string().max(150), "a".repeat(151))).toBe("Use at most 150 characters");
    expect(messageOf(z.array(z.string()).max(1), ["a", "b"])).toBe("Use at most 1");
  });

  it("keeps a message written in the schema", () => {
    expect(messageOf(z.string().min(1, "Name is required"), "")).toBe("Name is required");
  });
});
