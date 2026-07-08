import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";

export type Tier = "guest" | "free" | "premium" | "vip";

/**
 * Global premium gate. Reads subscription_tier from profiles table,
 * subscribes to realtime updates, and re-verifies with Stripe on mount.
 */
export function usePremium() {
  const [tier, setTier] = useState<Tier>("guest");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let alive = true;
    let channel: ReturnType<typeof supabase.channel> | null = null;

    const load = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) { if (alive) { setTier("guest"); setLoading(false); } return; }

      const { data: profile } = await supabase
        .from("profiles")
        .select("subscription_tier")
        .eq("user_id", user.id)
        .maybeSingle();
      if (!alive) return;
      setTier(((profile?.subscription_tier as Tier) || "free"));
      setLoading(false);

      // Re-verify with Stripe in the background
      supabase.functions.invoke("check-subscription").catch(() => {});

      // Live updates when tier changes
      channel = supabase
        .channel(`profile-tier-${user.id}`)
        .on(
          "postgres_changes",
          { event: "UPDATE", schema: "public", table: "profiles", filter: `user_id=eq.${user.id}` },
          (payload) => {
            const t = (payload.new as any)?.subscription_tier as Tier;
            if (t) setTier(t);
          }
        )
        .subscribe();
    };
    load();

    const { data: sub } = supabase.auth.onAuthStateChange(() => load());
    return () => {
      alive = false;
      sub.subscription.unsubscribe();
      if (channel) supabase.removeChannel(channel);
    };
  }, []);

  const isPremium = tier === "premium" || tier === "vip";
  return { tier, isPremium, loading };
}
