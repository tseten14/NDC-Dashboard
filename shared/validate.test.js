import { describe, expect, it } from "vitest";
import { z } from "zod";
import { assertValidPayload, safeParseOrLog } from "./validate.js";

describe("assertValidPayload", () => {
  const schema = z.object({ n: z.number() });

  it("returns parsed data when the payload matches", () => {
    expect(assertValidPayload(schema, { n: 1 }, "test")).toEqual({ n: 1 });
  });

  it("throws when the payload fails validation (fail-closed outbound)", () => {
    expect(() => assertValidPayload(schema, { n: "x" }, "test.outbound")).toThrow(
      "Invalid test.outbound payload",
    );
    expect(safeParseOrLog(schema, { n: "x" }, "test.outbound").ok).toBe(false);
  });

  it("rejects non-finite numbers when the schema requires finite values", () => {
    const finiteSchema = z.object({ n: z.number().finite() });
    expect(() => assertValidPayload(finiteSchema, { n: Number.NaN }, "test.finite")).toThrow(
      "Invalid test.finite payload",
    );
  });
});