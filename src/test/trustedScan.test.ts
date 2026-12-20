import { describe, expect, it, vi } from "vitest";
import { saveTrustedScan } from "../../supabase/functions/scan-verify/trustedScan";

describe("server scan persistence", () => {
  it("stores the server result and attestation under the authenticated account", async () => {
    const insert = vi.fn().mockReturnValue({ select: () => ({ single: async () => ({ data: { id: "scan" }, error: null }) }) });
    const result = { product_name: "Test", halal_status: "حلال", overall_score: 80, verification: { status: "verified" } };
    expect(await saveTrustedScan({ from: () => ({ insert }) }, "owner", result)).toBe("scan");
    expect(insert).toHaveBeenCalledWith(expect.objectContaining({ user_id: "owner", server_verified: true, result_data: result }));
  });
  it("does not return a successful scan when persistence fails", async () => {
    const admin = { from: () => ({ insert: () => ({ select: () => ({ single: async () => ({ error: true }) }) }) }) };
    await expect(saveTrustedScan(admin, "owner", { overall_score: 5 })).rejects.toThrow("Unable to save analysis");
  });
});