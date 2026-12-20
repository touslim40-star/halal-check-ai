import { afterEach, describe, expect, it, vi } from "vitest";
import { fetchSourceJson, SOURCE_TIMEOUT_MS } from "../../supabase/functions/scan-verify/sourceFetch";

afterEach(() => vi.useRealTimers());
describe("external lookup budget", () => {
  it("returns source data without an artificial delay and clears the deadline", async () => {
    vi.useFakeTimers();
    const fetcher = vi.fn().mockResolvedValue({ ok: true, json: async () => ({ status: 1 }) });
    expect(await fetchSourceJson("https://example.test/product", {}, fetcher)).toEqual({ status: 1 });
    expect(vi.getTimerCount()).toBe(0);
  });
  it("stops slow sources within 3.5 seconds and aborts their network request", async () => {
    vi.useFakeTimers();
    let signal: AbortSignal;
    const fetcher = vi.fn((_url, options) => { signal = options.signal; return new Promise<Response>(() => {}); });
    const result = fetchSourceJson("https://example.test/product", {}, fetcher);
    const assertion = expect(result).rejects.toMatchObject({ name: "AbortError" });
    await vi.advanceTimersByTimeAsync(SOURCE_TIMEOUT_MS);
    await assertion;
    expect(signal!.aborted).toBe(true);
  });
  it("includes reading the response body in the same deadline", async () => {
    vi.useFakeTimers();
    const fetcher = vi.fn().mockResolvedValue({ ok: true, json: () => new Promise(() => {}) });
    const assertion = expect(fetchSourceJson("https://example.test/product", {}, fetcher)).rejects.toMatchObject({ name: "AbortError" });
    await vi.advanceTimersByTimeAsync(SOURCE_TIMEOUT_MS);
    await assertion;
  });
});
