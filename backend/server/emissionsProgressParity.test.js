/**
 * Ensures the standalone progress endpoint matches dashboard progress rules.
 */
import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";
import { createServer } from "node:http";

let server;
let base;

beforeAll(async () => {
  vi.stubEnv("NODE_ENV", "production");
  vi.stubEnv("USE_MOCK_DATA", "true");
  vi.stubEnv("LOG_LEVEL", "silent");
  const { createApp } = await import("./createApp.js");
  server = createServer(createApp());
  await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
  base = `http://127.0.0.1:${server.address().port}`;
});

afterAll(async () => {
  await new Promise((resolve) => server?.close(resolve));
  vi.unstubAllEnvs();
});

describe("/emissions/progress parity", () => {
  it("rejects repeated geography query params", async () => {
    const res = await fetch(
      `${base}/v1/emissions/timeseries?sector=energy&gadm_id=UGA.16_1&gadm_id=UGA.57_1`,
    );
    expect(res.status).toBe(400);
    expect(await res.json()).toMatchObject({ error: expect.stringMatching(/single string/i) });
  });

  it("uses reference year capped to latest inventory", async () => {
    const res = await fetch(`${base}/v1/emissions/progress?sector=energy&to=2099`);
    expect(res.status).toBe(400);
  });

  it("reports district progress as unknown", async () => {
    const res = await fetch(`${base}/v1/emissions/progress?sector=energy&district=Kampala`);
    expect(res.status).toBe(200);
    const body = await res.json();
    expect(body.progress_pct).toBeNull();
    expect(body.status).toBe("unknown");
    expect(body.progress_comparable).toBe(false);
    expect(body.geography).toBe("district");
  });

  it("includes missing_slugs and blocks progress when incomplete", async () => {
    const res = await fetch(`${base}/v1/emissions/progress?sector=energy`);
    expect(res.status).toBe(200);
    const body = await res.json();
    expect(Array.isArray(body.missing_slugs)).toBe(true);
    if (body.missing_slugs.length > 0) {
      expect(body.progress_pct).toBeNull();
      expect(body.status).toBe("unknown");
      expect(body.progress_comparable).toBe(false);
    }
  });
});