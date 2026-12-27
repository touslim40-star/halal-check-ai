import { supabase } from "@/integrations/supabase/client";
import { FREE_DAILY_SCAN_LIMIT } from "@/lib/pricing";

const VALID_TIERS = ["free", "premium", "vip"] as const;
type PaidTier = "premium" | "vip";

/**
 * Display-only quota estimate.
 * Paid tier is read from the server's webhook-verified entitlement endpoint;
 * scan authorization is still enforced atomically by the scan Edge Function.
 */
export async function checkScanQuota(): Promise<{ allowed: boolean; remaining: number; tier: string }> {
  try {
    const { data: { user }, error: authError } = await supabase.auth.getUser();
    if (authError || !user) {
      return { allowed: true, remaining: FREE_DAILY_SCAN_LIMIT, tier: "guest" };
    }

    const { data: entitlement, error: entitlementError } =
      await supabase.functions.invoke("check-subscription");
    const serverTier = entitlement?.tier;
    const tier = !entitlementError && VALID_TIERS.includes(serverTier)
      ? serverTier
      : "free";

    if (tier === "premium" || tier === "vip") {
      return { allowed: true, remaining: Infinity, tier: tier as PaidTier };
    }

    const today = new Date().toISOString().slice(0, 10);
    const { data: limit, error: limitError } = await supabase
      .from("scan_limits")
      .select("count")
      .eq("user_id", user.id)
      .eq("scan_date", today)
      .maybeSingle();

    // Quota display fails closed when its read is unavailable; the scan server remains authoritative.
    if (limitError) {
      return { allowed: false, remaining: 0, tier: "free" };
    }

    const used = Number.isFinite(limit?.count) ? Math.max(0, Number(limit?.count)) : 0;
    const remaining = Math.max(0, FREE_DAILY_SCAN_LIMIT - used);
    return { allowed: remaining > 0, remaining, tier: "free" };
  } catch {
    return { allowed: false, remaining: 0, tier: "free" };
  }
}
