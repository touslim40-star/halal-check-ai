import { afterEach, describe, expect, it, vi } from "vitest";
const { invoke } = vi.hoisted(() => ({ invoke: vi.fn() }));
vi.mock("@/integrations/supabase/client", () => ({ supabase: { functions: { invoke } } }));
import { runScan, SCAN_TIMEOUT_MS } from "./scanEngine";
afterEach(() => { vi.useRealTimers(); vi.clearAllMocks(); });
const abortedRequest = (_name: string, { signal }: { signal: AbortSignal }) => new Promise((_, reject) => signal.addEventListener("abort", () => reject(new DOMException("Aborted", "AbortError"))));
describe("scan request lifecycle", () => {
  it("does not wait indefinitely and returns a translated timeout", async () => {
    vi.useFakeTimers(); invoke.mockImplementation(abortedRequest);
    const result = runScan({ ingredients_text: "sugar" }, "ar");
    await vi.advanceTimersByTimeAsync(SCAN_TIMEOUT_MS);
    expect(await result).toMatchObject({ ok: false, code: "scan_timeout", message: "الفحص استغرق وقتًا طويلًا." });
    expect(vi.getTimerCount()).toBe(0);
  });
  it("aborts when the visitor cancels", async () => {
    invoke.mockImplementation(abortedRequest);
    const controller = new AbortController();
    const result = runScan({ ingredients_text: "sugar" }, "en", controller.signal);
    controller.abort();
    expect(await result).toMatchObject({ ok: false, code: "cancelled" });
  });


  it("sends the selected AI response language to the server", async () => {
    const data = { halal_status: "غير معروف", confidence: 0, scan_id: "localized-scan" };
    invoke.mockResolvedValue({ data, error: null });
    await runScan({ ingredients_text: "gelatin" }, "ar", undefined, "ja");
    expect(invoke).toHaveBeenCalledWith("scan-verify", expect.objectContaining({
      body: expect.objectContaining({ response_language: "ja" }),
    }));
  });
  it("keeps server results unchanged and clears its timer", async () => {
    vi.useFakeTimers();
    const data = { halal_status: "مشبوه", confidence: 60, scan_id: "server-scan" };
    invoke.mockResolvedValue({ data, error: null });
    expect(await runScan({ barcode: "1234567890" }, "ar")).toEqual({ ok: true, result: data });
    expect(vi.getTimerCount()).toBe(0);
  });
});
