import { describe, expect, it, vi, afterEach } from "vitest";
import { CLIMATE_TRACE_MAX_BYTES, fetchUpstream } from "../../config/climateTrace.js";

function mockResponse({ chunks, contentLength, getReader = true }) {
  const encoder = new TextEncoder();
  const bodyChunks = chunks.map((c) => (typeof c === "string" ? encoder.encode(c) : c));
  const headers = new Map();
  if (contentLength != null) headers.set("content-length", String(contentLength));
  return {
    ok: true,
    headers: { get: (k) => headers.get(k) ?? null },
    text: async () => bodyChunks.map((b) => new TextDecoder().decode(b)).join(""),
    body: getReader
      ? {
          getReader() {
            let i = 0;
            return {
              async read() {
                if (i >= bodyChunks.length) return { done: true, value: undefined };
                return { done: false, value: bodyChunks[i++] };
              },
              cancel: vi.fn(),
            };
          },
        }
      : null,
  };
}

describe("fetchUpstream response size guard", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("rejects chunked bodies that exceed CLIMATE_TRACE_MAX_BYTES", async () => {
    const big = "x".repeat(CLIMATE_TRACE_MAX_BYTES + 1);
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => mockResponse({ chunks: [big] })),
    );
    await expect(fetchUpstream("https://example.test/emissions", "test")).rejects.toThrow(/too large/);
  });

  it("parses valid JSON when Content-Length is absent", async () => {
    const payload = { totals: { summaries: [] } };
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => mockResponse({ chunks: [JSON.stringify(payload)] })),
    );
    await expect(fetchUpstream("https://example.test/emissions", "test")).resolves.toEqual(payload);
  });
});