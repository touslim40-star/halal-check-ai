import { supabase } from "@/integrations/supabase/client";
import { FREE_DAILY_SCAN_LIMIT } from "@/lib/pricing";

/**
 * Checks if the current user can perform another scan today.
 * Returns { allowed, remaining, tier }.
 * Premium/VIP users have unlimited scans.
 */
export async function checkScanQuota(): Promise<{ allowed: boolean; remaining: number; tier: string }> {
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { allowed: true, remaining: FREE_DAILY_SCAN_LIMIT, tier: "guest" };

  // Get tier from profile
  const { data: profile } = await supabase
    .from("profiles")
    .select("subscription_tier")
    .eq("user_id", user.id)
    .maybeSingle();

  const tier = (profile?.subscription_tier as string) || "free";
  if (tier === "premium" || tier === "vip") {
    return { allowed: true, remaining: Infinity, tier };
  }

  const today = new Date().toISOString().slice(0, 10);
  const { data: limit } = await supabase
    .from("scan_limits")
    .select("count")
    .eq("user_id", user.id)
    .eq("scan_date", today)
    .maybeSingle();

  const used = limit?.count || 0;
  const remaining = Math.max(0, FREE_DAILY_SCAN_LIMIT - used);
  return { allowed: remaining > 0, remaining, tier };
}

/**
 * Increments today's scan count for the current user.
 */
export async function recordScan(): Promise<void> {
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return;
  const today = new Date().toISOString().slice(0, 10);
  const { data: existing } = await supabase
    .from("scan_limits")
    .select("id, count")
    .eq("user_id", user.id)
    .eq("scan_date", today)
    .maybeSingle();

  if (existing) {
    await supabase.from("scan_limits").update({ count: existing.count + 1 }).eq("id", existing.id);
  } else {
    await supabase.from("scan_limits").insert({ user_id: user.id, scan_date: today, count: 1 });
  }
}
