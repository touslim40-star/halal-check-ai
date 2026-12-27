import { isComplimentaryAccount } from "../check-subscription/complimentary.ts";

export type VerifiedTier = "free" | "premium" | "vip";

export type VerifiedEntitlement = {
  tier: VerifiedTier;
  active: boolean;
  subscriptionEnd: string | null;
  cancelAtPeriodEnd: boolean;
  complimentary: boolean;
};

/**
 * Reads only entitlements written by the signed Stripe webhook.
 * Never trusts profiles.subscription_tier, local storage, or browser claims.
 * Any lookup error throws so callers fail closed instead of granting paid access.
 */
export async function getVerifiedEntitlement(
  admin: any,
  user: { id: string; email?: string | null; email_confirmed_at?: string | null },
): Promise<VerifiedEntitlement> {
  if (user.email && user.email_confirmed_at && isComplimentaryAccount(user.email, user.id)) {
    return {
      tier: "vip",
      active: true,
      subscriptionEnd: null,
      cancelAtPeriodEnd: false,
      complimentary: true,
    };
  }

  const { data, error } = await admin
    .from("subscription_entitlements")
    .select("tier,status,current_period_end,cancel_at_period_end")
    .eq("user_id", user.id)
    .maybeSingle();

  if (error) {
    throw new Error("Unable to verify subscription entitlement");
  }

  const expiresAt = typeof data?.current_period_end === "string" ? data.current_period_end : null;
  const expiryMs = expiresAt ? Date.parse(expiresAt) : Number.NaN;
  const currentlyPaid =
    (data?.status === "active" || data?.status === "trialing") &&
    Number.isFinite(expiryMs) &&
    expiryMs > Date.now() &&
    (data?.tier === "premium" || data?.tier === "vip");

  return {
    tier: currentlyPaid ? data.tier : "free",
    active: currentlyPaid,
    subscriptionEnd: expiresAt,
    cancelAtPeriodEnd: currentlyPaid && data?.cancel_at_period_end === true,
    complimentary: false,
  };
}
