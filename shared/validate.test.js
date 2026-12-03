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
});