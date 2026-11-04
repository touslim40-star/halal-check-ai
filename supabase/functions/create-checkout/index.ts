import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import Stripe from "https://esm.sh/stripe@18.5.0";
import { findCustomerForUser } from "../_shared/stripeCustomer.ts";
import { createClient } from "npm:@supabase/supabase-js@2.57.2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

const SUB_PATH = encodeURI("/الاشتراك");
const PRICE_IDS: Record<string, string> = {
  premium: "price_1TitvJA98FQggGVoYT8S6PAa",
  vip: "price_1TitvlA98FQggGVoViixZcSM",
};

const ALLOWED_ORIGINS = ["https://halal-check-insight.lovable.app", "https://id-preview--53553298-748d-4d24-bd3c-bcdeca61de7e.lovable.app", "http://localhost:8080"];
const safeOrigin = (o: string | null) => (o && ALLOWED_ORIGINS.includes(o) ? o : ALLOWED_ORIGINS[0]);

serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });

  const supabaseClient = createClient(
    Deno.env.get("SUPABASE_URL") ?? "",
    Deno.env.get("SUPABASE_ANON_KEY") ?? ""
  );

  try {
    const { tier = "premium" } = await req.json().catch(() => ({}));
    const priceId = PRICE_IDS[tier];
    if (!priceId) throw new Error("Invalid tier");

    const authHeader = req.headers.get("Authorization")!;
    const token = authHeader.replace("Bearer ", "");
    const { data } = await supabaseClient.auth.getUser(token);
    const user = data.user;
    if (!user?.email) throw new Error("User not authenticated");
    if (!user.email_confirmed_at) throw new Error("Email not verified");

    const stripe = new Stripe(Deno.env.get("STRIPE_SECRET_KEY") || "", { apiVersion: "2025-08-27.basil" });
    let customerId = await findCustomerForUser(stripe, user.id, user.email);

    // Guard against duplicate subscriptions: if an active sub already exists, send the
    // user to the billing portal instead of creating a second paid subscription.
    if (customerId) {
      const active = await stripe.subscriptions.list({ customer: customerId, status: "active", limit: 1 });
      if (active.data.length > 0) {
        const portal = await stripe.billingPortal.sessions.create({
          customer: customerId,
          return_url: `${safeOrigin(req.headers.get("origin"))}${SUB_PATH}`,
        });
        return new Response(JSON.stringify({ url: portal.url, already_subscribed: true }), {
          headers: { ...corsHeaders, "Content-Type": "application/json" },
          status: 200,
        });
      }
    }

    if (!customerId) {
      const created = await stripe.customers.create({ email: user.email, metadata: { supabase_user_id: user.id } });
      customerId = created.id;
    }

    const session = await stripe.checkout.sessions.create({
      customer: customerId,
      line_items: [{ price: priceId, quantity: 1 }],
      mode: "subscription",
      client_reference_id: user.id,
      subscription_data: { metadata: { supabase_user_id: user.id } },
      allow_promotion_codes: true,
      success_url: `${safeOrigin(req.headers.get("origin"))}${SUB_PATH}?success=true&session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${safeOrigin(req.headers.get("origin"))}${SUB_PATH}?canceled=true`,
    });

    return new Response(JSON.stringify({ url: session.url }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
      status: 200,
    });
  } catch (error: any) {
    console.error("[create-checkout] error:", error?.message);
    return new Response(JSON.stringify({ error: "Unable to start checkout" }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
      status: 500,
    });
  }
});
