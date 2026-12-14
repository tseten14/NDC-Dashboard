import { describe, expect, it, beforeEach, afterEach } from "vitest";
import { randomUUID } from "node:crypto";
import { rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import { appendIngestedObservations } from "./ingestObservationStore.js";

let storeFile;

beforeEach(() => {
  storeFile = path.join(tmpdir(), `ndc-ingest-unit-${randomUUID()}.json`);
  process.env.INGEST_STORE_PATH = storeFile;
});

afterEach(async () => {
  delete process.env.INGEST_STORE_PATH;
  if (storeFile) await rm(storeFile, { force: true });
});

describe("appendIngestedObservations", () => {
  it("rejects non-finite observation values before writing the store", async () => {
    await expect(
      appendIngestedObservations(
        [{ targetId: "t1", year: 2023, value: "not-a-number", source: "test" }],
        new Map([["t1", "Test target"]]),
      ),
    ).rejects.toThrow(/invalid_observation_value/);
  });
});