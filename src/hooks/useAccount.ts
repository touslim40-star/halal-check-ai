import { useCallback, useEffect, useRef, useState } from "react";
import type { Session, User } from "@supabase/supabase-js";
import { supabase } from "@/integrations/supabase/client";

export type Tier = "guest" | "free" | "premium" | "vip";

export type AccountProfile = {
  display_name: string | null;
  avatar_url: string | null;
  country: string | null;
  subscription_tier: string | null;
  referral_code: string | null;
  preferred_language: string | null;
};

type AccountState = {
  session: Session | null;
  user: User | null;
  profile: AccountProfile | null;
  /** Ready-to-render avatar source: https url, or null when a preset/initials should be used */
  avatarSrc: string | null;
  tier: Tier;
  isPremium: boolean;
  loading: boolean;
};

const EMPTY: AccountState = {
  session: null,
  user: null,
  profile: null,
  avatarSrc: null,
  tier: "guest",
  isPremium: false,
  loading: true,
};

/**
 * Single source of truth for the account: session, profile, avatar and subscription tier.
 * - Registers the auth listener first, then hydrates (avoids missed events / deadlocks).
 * - Keeps presentation fields live through a realtime subscription on the profile row.
 * - Loads the paid tier only from the server's webhook-verified entitlement endpoint.
 */
export function useAccount() {
  const [state, setState] = useState<AccountState>(EMPTY);
  const channelRef = useRef<ReturnType<typeof supabase.channel> | null>(null);
  const aliveRef = useRef(true);

  const resolveAvatar = useCallback(async (avatar_url: string | null | undefined) => {
    if (!avatar_url) return null;
    if (avatar_url.startsWith("http")) return avatar_url;
    if (avatar_url.startsWith("storage:")) {
      const path = avatar_url.slice(8);
      const { data } = await supabase.storage.from("avatars").createSignedUrl(path, 60);
      return data?.signedUrl ?? null;
    }
    return null; // preset:* -> rendered locally
  }, []);

  const hydrate = useCallback(
    async (session: Session | null) => {
      if (!session?.user) {
        if (channelRef.current) {
          supabase.removeChannel(channelRef.current);
          channelRef.current = null;
        }
        if (aliveRef.current) setState({ ...EMPTY, loading: false });
        return;
      }

      const user = session.user;
      const { data: profile } = await supabase
        .from("profiles")
        .select("display_name, avatar_url, country, subscription_tier, referral_code, preferred_language")
        .eq("user_id", user.id)
        .maybeSingle();

      const metaAvatar =
        (user.user_metadata?.avatar_url as string | undefined) ||
        (user.user_metadata?.picture as string | undefined) ||
        null;

      const avatarSrc = (await resolveAvatar(profile?.avatar_url)) ?? metaAvatar;

      if (!aliveRef.current) return;
      // Start fail-closed. The profile row is presentation data, not proof of payment.
      // The verified tier is loaded immediately below from check-subscription.
      setState({
        session,
        user,
        profile: (profile as AccountProfile) ?? null,
        avatarSrc,
        tier: "free",
        isPremium: false,
        loading: false,
      });

      // Refresh the UI from the read-only, webhook-verified entitlement endpoint.
      // Backend authorization never relies on this client-side state.
      supabase.functions.invoke("check-subscription").then(({ data, error }) => {
        if (error || !data || !["free", "premium", "vip"].includes(data.tier)) return;
        if (!aliveRef.current) return;
        const verifiedTier = data.tier as Tier;
        setState((prev) => ({
          ...prev,
          tier: verifiedTier,
          isPremium: verifiedTier === "premium" || verifiedTier === "vip",
        }));
      }).catch(() => {});

      // Live tier / profile updates across devices.
      if (channelRef.current) supabase.removeChannel(channelRef.current);
      channelRef.current = supabase
        .channel(`account-${user.id}`)
        .on(
          "postgres_changes",
          { event: "UPDATE", schema: "public", table: "profiles", filter: `user_id=eq.${user.id}` },
          async (payload) => {
            const next = payload.new as AccountProfile;
            const src = (await resolveAvatar(next.avatar_url)) ?? metaAvatar;
            if (!aliveRef.current) return;
            setState((prev) => ({
              ...prev,
              profile: next,
              avatarSrc: src,
              // Do not let a profile-row value overwrite the webhook-verified tier.
            }));
          }
        )
        .subscribe();
    },
    [resolveAvatar]
  );

  useEffect(() => {
    aliveRef.current = true;

    const { data: sub } = supabase.auth.onAuthStateChange((_event, session) => {
      // Defer Supabase calls out of the callback to avoid deadlocks.
      setTimeout(() => hydrate(session), 0);
    });

    supabase.auth.getSession().then(({ data }) => hydrate(data.session));

    return () => {
      aliveRef.current = false;
      sub.subscription.unsubscribe();
      if (channelRef.current) supabase.removeChannel(channelRef.current);
    };
  }, [hydrate]);

  const refresh = useCallback(async () => {
    const { data } = await supabase.auth.getSession();
    await hydrate(data.session);
  }, [hydrate]);

  const signOut = useCallback(async () => {
    try {
      await supabase.auth.signOut({ scope: "local" });
    } catch {
      /* session already gone – treated as success */
    }
    try {
      localStorage.removeItem("hc_guest_mode");
    } catch {
      /* ignore */
    }
    setState({ ...EMPTY, loading: false });
  }, []);

  return { ...state, refresh, signOut };
}
