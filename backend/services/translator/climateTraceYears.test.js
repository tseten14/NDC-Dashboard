import { describe, expect, it } from "vitest";
import { DEFAULT_TRANSLATOR_YEAR, TRANSLATOR_YEARS } from "./climateTrace.js";
import { latestInventoryYear } from "../../../shared/inventoryYears.js";

describe("TRANSLATOR_YEARS", () => {
  it("lists 2021 through the latest verified inventory year only", () => {
    const max = latestInventoryYear();
    expect(TRANSLATOR_YEARS.at(-1)).toBe(max);
    expect(TRANSLATOR_YEARS).not.toContain(max + 1);
    expect(TRANSLATOR_YEARS[0]).toBe(2021);
  });

  it("defaults to the latest verified inventory year", () => {
    expect(DEFAULT_TRANSLATOR_YEAR).toBe(latestInventoryYear());
  });
});