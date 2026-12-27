import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import Stripe from "https://esm.sh/stripe@18.5.0";
import { createClient } from "npm:@supabase/supabase-js@2.57.2";
import { findCustomerForUser } from "../_shared/stripeCustomer.ts";
import { getVerifiedEntitlement } from "../_shared/entitlement.ts";

const ALLOWED_ORIGINS = new Set([
  "https://halal-check-insight.lovable.app",
  "https://id-preview--53553298-748d-4d24-bd3c-bcdeca61de7e.lovable.app",
  "http://localhost:5173",
  "http://localhost:8080",
]);

// Monthly prices and the new VIP price are configured as Supabase Edge Function
// secrets. Premium annual keeps the existing $9.99/year Stripe Price as a fallback.
// Never create a checkout session when the configured Stripe Price is missing.
const PLAN_CONFIG: Record<string, {
  tier: "premium" | "vip";
  envKey: string;
  amount: number;
  interval: "month" | "year";
  fallbackPriceId?: string;
}> = {
  monthly_199: { tier: "premium", envKey: "STRIPE_PRICE_MONTHLY_199", amount: 199, interval: "month" },
  premium_monthly_299: { tier: "premium", envKey: "STRIPE_PRICE_PREMIUM_MONTHLY_299", amount: 299, interval: "month" },
  premium_annual_999: {
    tier: "premium",
    envKey: "STRIPE_PRICE_PREMIUM_ANNUAL_999",
    amount: 999,
    interval: "year",
    fallbackPriceId: "price_1TitvJA98FQggGVoYT8S6PAa",
  },
  vip_annual_2999: { tier: "vip", envKey: "STRIPE_PRICE_VIP_ANNUAL_2999", amount: 2999, interval: "year" },
};

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json", "Cache-Control": "no-store" },
  });

const safeOrigin = (origin: string | null) =>
  origin && ALLOWED_ORIGINS.has(origin)
    ? origin
    : "https://halal-check-insight.lovable.app";

serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });
  if (req.method !== "POST") return json({ error: "method_not_allowed" }, 405);

  try {
    const stripeKey = Deno.env.get("STRIPE_SECRET_KEY");
    const supabaseUrl = Deno.env.get("SUPABASE_URL");
    const serviceRoleKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
    if (!stripeKey || !supabaseUrl || !serviceRoleKey) {
      console.error("[create-checkout] Required server secrets are missing");
      return json({ error: "checkout_not_configured" }, 503);
    }

    const authorization = req.headers.get("Authorization") ?? "";
    const token = authorization.replace(/^Bearer\\s+/i, "");
    if (!token || token === authorization) return json({ error: "unauthorized" }, 401);

    const admin = createClient(supabaseUrl, serviceRoleKey, {
      auth: { persistSession: false },
    });
    const { data: authData, error: authError } = await admin.auth.getUser(token);
    const user = authData.user;
    if (authError || !user?.email || !user.email_confirmed_at) {
      return json({ error: "verified_account_required" }, 401);
    }

    const body = await req.json().catch(() => null);
    const requestBody = body && typeof body === "object"
      ? body as Record<string, unknown>
      : {};
    // Accept legacy clients during rollout, but map them to explicit billing plans.
    const legacyTier = requestBody.tier;
    const requestedPlanCode = typeof requestBody.planCode === "string"
      ? requestBody.planCode
      : legacyTier === "premium"
        ? "premium_annual_999"
        : legacyTier === "vip"
          ? "vip_annual_2999"
          : null;
    if (!requestedPlanCode || !Object.prototype.hasOwnProperty.call(PLAN_CONFIG, requestedPlanCode)) {
      return json({ error: "invalid_plan" }, 400);
    }
    const plan = PLAN_CONFIG[requestedPlanCode];
    const tier = plan.tier;
    const priceId = Deno.env.get(plan.envKey) || plan.fallbackPriceId;
    if (!priceId) {
      console.warn("[create-checkout] Price is not configured for plan:", requestedPlanCode);
      return json({ error: "price_not_configured", plan: requestedPlanCode }, 503);
    }

    // Only signed webhook entitlements can grant an active tier.
    const entitlement = await getVerifiedEntitlement(admin, user);
    if (entitlement.active) {
      return json({ error: "active_subscription_use_portal", tier: entitlement.tier }, 409);
    }

    const stripe = new Stripe(stripeKey, { apiVersion: "2025-08-27.basil" });
    // Verify the selected Stripe Price so a misconfigured ID cannot charge
    // a different USD amount or recurrence than the plan shown in the app.
    const configuredPrice = await stripe.prices.retrieve(priceId);
    if (
      !configuredPrice.active ||
      configuredPrice.currency !== "usd" ||
      configuredPrice.unit_amount !== plan.amount ||
      configuredPrice.recurring?.interval !== plan.interval ||
      configuredPrice.recurring?.interval_count !== 1
    ) {
      console.error("[create-checkout] Stripe Price does not match displayed plan", requestedPlanCode);
      return json({ error: "price_configuration_mismatch", plan: requestedPlanCode }, 503);
    }

    let customerId = await findCustomerForUser(stripe, user.id, user.email);

    if (customerId) {
      // Stripe is also checked so a very recent checkout is not duplicated
      // while its webhook event is still being processed.
      const subscriptions = await stripe.subscriptions.list({
        customer: customerId,
        status: "all",
        limit: 30,
      });
      const hasCurrentSubscription = subscriptions.data.some((subscription) =>
        (subscription.status === "active" || subscription.status === "trialing") &&
        subscription.items.data.some((item) => {
          const end = item.current_period_end;
          return Number.isFinite(end) && end * 1000 > Date.now();
        })
      );

      if (hasCurrentSubscription) {
        const portal = await stripe.billingPortal.sessions.create({
          customer: customerId,
          return_url: `${safeOrigin(req.headers.get("origin"))}/الاشتراك`,
        });
        return json({ url: portal.url, already_subscribed: true });
      }

      await stripe.customers.update(customerId, {
        metadata: { supabase_user_id: user.id },
      });
    } else {
      const customer = await stripe.customers.create({
        email: user.email,
        name: typeof user.user_metadata?.display_name === "string"
          ? user.user_metadata.display_name.slice(0, 120)
          : undefined,
        metadata: { supabase_user_id: user.id },
      });
      customerId = customer.id;
    }

    const origin = safeOrigin(req.headers.get("origin"));
    const session = await stripe.checkout.sessions.create({
      customer: customerId,
      client_reference_id: user.id,
      mode: "subscription",
      line_items: [{ price: priceId, quantity: 1 }],
      metadata: {
        supabase_user_id: user.id,
        requested_plan: requestedPlanCode,
      },
      subscription_data: {
        metadata: {
          supabase_user_id: user.id,
          requested_tier: tier,
          requested_plan: requestedPlanCode,
        },
      },
      allow_promotion_codes: true,
      success_url: `${origin}/الاشتراك?success=true&session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${origin}/الاشتراك?canceled=true`,
    });

    if (!session.url) return json({ error: "checkout_url_missing" }, 502);
    return json({ url: session.url, session_id: session.id });
  } catch (error) {
    console.error("[create-checkout] error:", error instanceof Error ? error.message : "unknown");
    return json({ error: "checkout_creation_failed" }, 500);
  }
});
