import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import Stripe from "https://esm.sh/stripe@18.5.0";
import { findCustomerForUser } from "../_shared/stripeCustomer.ts";
import { createClient } from "npm:@supabase/supabase-js@2.57.2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

const PRODUCT_TO_TIER: Record<string, string> = {
  prod_UiKabtjeoAOfiv: "premium",
  prod_UiKaQ4hr7Xv0EQ: "vip",
};

const ALLOWED_ORIGINS = ["https://halal-check-insight.lovable.app", "https://id-preview--53553298-748d-4d24-bd3c-bcdeca61de7e.lovable.app", "http://localhost:8080"];
const safeOrigin = (o: string | null) => (o && ALLOWED_ORIGINS.includes(o) ? o : ALLOWED_ORIGINS[0]);

serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });

  const supabase = createClient(
    Deno.env.get("SUPABASE_URL") ?? "",
    Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "",
    { auth: { persistSession: false } }
  );

  try {
    const stripeKey = Deno.env.get("STRIPE_SECRET_KEY");
    if (!stripeKey) throw new Error("STRIPE_SECRET_KEY missing");

    const authHeader = req.headers.get("Authorization");
    if (!authHeader) throw new Error("No auth header");
    const token = authHeader.replace("Bearer ", "");

    const { data: userData, error: userErr } = await supabase.auth.getUser(token);
    if (userErr) throw new Error(userErr.message);
    const user = userData.user;
    if (!user?.email) throw new Error("Not authenticated");
    if (!user.email_confirmed_at) throw new Error("Email not verified");

    // Owner-granted complimentary VIP accounts (verified email required above).
    const COMPLIMENTARY = ["toumoh94@gmail.com", "touslim40@gmail.com", "tounassi40@gmail.com", "toumoh15@gmail.com"];
    if (COMPLIMENTARY.includes(user.email.toLowerCase())) {
      await supabase.from("profiles").update({ subscription_tier: "vip" }).eq("user_id", user.id);
      return new Response(JSON.stringify({ subscribed: true, tier: "vip", subscription_end: null, complimentary: true }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const stripe = new Stripe(stripeKey, { apiVersion: "2025-08-27.basil" });
    const customerId = await findCustomerForUser(stripe, user.id, user.email);

    const setTier = async (tier: string) => {
      await supabase.from("profiles").update({ subscription_tier: tier }).eq("user_id", user.id);
    };

    if (!customerId) {
      await setTier("free");
      return new Response(JSON.stringify({ subscribed: false, tier: "free", subscription_end: null }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // "active" plus "trialing" both grant access; anything else falls back to free.
    const subs = await stripe.subscriptions.list({
      customer: customerId,
      status: "all",
      limit: 10,
    });
    const live = subs.data.find((s) => s.status === "active" || s.status === "trialing");

    if (!live) {
      await setTier("free");
      return new Response(JSON.stringify({ subscribed: false, tier: "free", subscription_end: null }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const item = live.items.data[0];
    const productId = (typeof item.price.product === "string" ? item.price.product : item.price.product?.id) as string;
    const tier = PRODUCT_TO_TIER[productId] || "premium";
    const periodEnd = (item as any)?.current_period_end ?? (live as any)?.current_period_end;
    const subscriptionEnd = periodEnd ? new Date(periodEnd * 1000).toISOString() : null;

    await setTier(tier);

    // One-time bonus points per paid subscription; the database rejects repeats.
    const BONUS: Record<string, number> = { premium: 100, vip: 300 };
    const { data: bonus } = await supabase.rpc("grant_subscription_bonus", {
      _user_id: user.id, _subscription_id: live.id, _points: BONUS[tier] ?? 100, _tier: tier,
    });

    return new Response(
      JSON.stringify({
        subscribed: true,
        tier,
        subscription_end: subscriptionEnd,
        cancel_at_period_end: live.cancel_at_period_end ?? false,
        bonus_points: (bonus as any)?.awarded ? (bonus as any).points : 0,
      }),
      { headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  } catch (error: any) {
    console.error("[check-subscription] error:", error?.message);
    return new Response(JSON.stringify({ error: "Unable to check subscription", subscribed: false, tier: "free" }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
      status: 500,
    });
  }
});
