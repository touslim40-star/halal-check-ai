import { useCallback, useEffect, useRef, useState } from "react";
import { supabase } from "@/integrations/supabase/client";

export type Tier = "guest" | "free" | "premium" | "vip";
const VALID_TIERS: readonly Tier[] = ["free", "premium", "vip"];

/**
 * Presentation-only subscription state.
 * Paid access is accepted only from the read-only endpoint backed by
 * signature-verified Stripe webhook entitlements. Profile fields are not proof
 * of payment and must never unlock paid features.
 */
export function usePremium() {
  const [tier, setTier] = useState<Tier>("guest");
  const [loading, setLoading] = useState(true);
  const requestId = useRef(0);

  const refresh = useCallback(async () => {
    const currentRequest = ++requestId.current;
    setLoading(true);
    try {
      const { data: authData, error: authError } = await supabase.auth.getUser();
      if (authError || !authData.user) {
        if (currentRequest === requestId.current) {
          setTier("guest");
          setLoading(false);
        }
        return;
      }

      const { data, error } = await supabase.functions.invoke("check-subscription");
      const verifiedTier = data?.tier as Tier | undefined;
      if (currentRequest !== requestId.current) return;

      if (!error && data && VALID_TIERS.includes(verifiedTier as Tier)) {
        setTier(verifiedTier as Tier);
      } else {
        // Fail closed on network/configuration errors: never assume paid access.
        setTier("free");
      }
    } catch {
      if (currentRequest === requestId.current) setTier("free");
    } finally {
      if (currentRequest === requestId.current) setLoading(false);
    }
  }, []);

  useEffect(() => {
    let alive = true;
    const refreshIfAlive = () => {
      if (alive) void refresh();
    };

    refreshIfAlive();
    const { data: authListener } = supabase.auth.onAuthStateChange(() => {
      // Defer Supabase calls out of the auth callback to avoid client deadlocks.
      window.setTimeout(refreshIfAlive, 0);
    });

    const onFocus = () => {
      if (document.visibilityState === "visible") refreshIfAlive();
    };
    window.addEventListener("focus", onFocus);
    document.addEventListener("visibilitychange", onFocus);

    return () => {
      alive = false;
      requestId.current += 1;
      authListener.subscription.unsubscribe();
      window.removeEventListener("focus", onFocus);
      document.removeEventListener("visibilitychange", onFocus);
    };
  }, [refresh]);

  const isPremium = tier === "premium" || tier === "vip";
  return { tier, isPremium, loading, refresh };
}
