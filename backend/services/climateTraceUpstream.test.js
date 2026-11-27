import { describe, it, expect, vi, afterEach } from "vitest";

describe("fetchUpstream body size limit", () => {
  const prevMax = process.env.CLIMATE_TRACE_MAX_BYTES;

  afterEach(() => {
    vi.unstubAllGlobals();
    vi.resetModules();
    if (prevMax === undefined) delete process.env.CLIMATE_TRACE_MAX_BYTES;
    else process.env.CLIMATE_TRACE_MAX_BYTES = prevMax;
  });

  it("rejects chunked responses larger than the limit without Content-Length", async () => {
    process.env.CLIMATE_TRACE_MAX_BYTES = "128";
    const stream = new ReadableStream({
      start(controller) {
        controller.enqueue(new TextEncoder().encode(`{"pad":"${"x".repeat(200)}"}`));
        controller.close();
      },
    });
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => ({
        ok: true,
        headers: new Headers(),
        body: stream,
      })),
    );

    const { fetchUpstream } = await import("../../config/climateTrace.js");
    await expect(
      fetchUpstream("https://api.climatetrace.org/v7/rankings/countries", "rankings"),
    ).rejects.toThrow(/response too large/);
  });

  it("accepts small JSON bodies without Content-Length", async () => {
    process.env.CLIMATE_TRACE_MAX_BYTES = "4096";
    const payload = JSON.stringify({ ok: true, rows: [] });
    const stream = new ReadableStream({
      start(controller) {
        controller.enqueue(new TextEncoder().encode(payload));
        controller.close();
      },
    });
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => ({
        ok: true,
        headers: new Headers(),
        body: stream,
      })),
    );

    const { fetchUpstream } = await import("../../config/climateTrace.js");
    const data = await fetchUpstream("https://api.climatetrace.org/v7/rankings/countries", "rankings");
    expect(data).toEqual({ ok: true, rows: [] });
  });
});