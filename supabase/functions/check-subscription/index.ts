import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "npm:@supabase/supabase-js@2.57.2";
import { getVerifiedEntitlement } from "../_shared/entitlement.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });

serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });
  if (req.method !== "POST") return json({ error: "Method not allowed" }, 405);

  try {
    const authorization = req.headers.get("Authorization");
    const token = authorization?.replace(/^Bearer\s+/i, "");
    if (!token) return json({ error: "Unauthorized" }, 401);

    const admin = createClient(
      Deno.env.get("SUPABASE_URL") ?? "",
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "",
      { auth: { persistSession: false } },
    );

    const { data, error } = await admin.auth.getUser(token);
    const user = data.user;
    if (error || !user?.email || !user.email_confirmed_at) {
      return json({ error: "Not authenticated" }, 401);
    }

    // Read-only: this endpoint cannot grant tiers, mint points, or refresh profiles.
    // Only apply_verified_subscription_event (called by a signature-verified Stripe webhook)
    // can write subscription_entitlements.
    const entitlement = await getVerifiedEntitlement(admin, user);

    return json({
      subscribed: entitlement.active,
      tier: entitlement.tier,
      subscription_end: entitlement.subscriptionEnd,
      cancel_at_period_end: entitlement.cancelAtPeriodEnd,
      complimentary: entitlement.complimentary,
    });
  } catch (error) {
    console.error("[check-subscription] error:", (error as Error).message);
    return json({ error: "Unable to verify subscription" }, 503);
  }
});
