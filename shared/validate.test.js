import { describe, it, expect, vi, afterEach } from "vitest";
import { z } from "zod";
import { requireValidPayload, safeParseOrLog } from "./validate.js";

describe("requireValidPayload", () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("returns parsed data when schema passes", () => {
    const schema = z.object({ n: z.number() });
    expect(requireValidPayload(schema, { n: 1 }, "test.ok")).toEqual({ n: 1 });
  });

  it("throws after logging when schema fails", () => {
    const schema = z.object({ n: z.number() });
    const spy = vi.spyOn(console, "error").mockImplementation(() => {});
    expect(() => requireValidPayload(schema, { n: "x" }, "test.bad")).toThrow(
      "Invalid outbound payload (test.bad)",
    );
    expect(safeParseOrLog(schema, { n: "x" }, "test.bad").ok).toBe(false);
    spy.mockRestore();
  });
});