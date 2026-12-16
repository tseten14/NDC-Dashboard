import { describe, expect, it } from "vitest";
import { resolveGeography } from "../lib/emissionsGeography.js";

describe("resolveGeography", () => {
  it("rejects non-string geography values", () => {
    const result = resolveGeography({ gadm_id: ["UGA.16_1", "UGA.17_1"] });
    expect(result).toMatchObject({ status: 400, error: expect.stringMatching(/single string/) });
  });

  it("defaults to national when geography is omitted", () => {
    expect(resolveGeography({})).toEqual({ gadmId: "UGA", districtName: null });
  });
});