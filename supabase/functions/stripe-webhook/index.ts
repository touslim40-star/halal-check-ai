import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import Stripe from "https://esm.sh/stripe@18.5.0";
import { createClient } from "npm:@supabase/supabase-js@2.57.2";

const PRODUCT_TO_TIER: Record<string, "premium" | "vip"> = {
  prod_UiKabtjeoAOfiv: "premium",
  prod_UiKaQ4hr7Xv0EQ: "vip",
};

const PRICE_TO_TIER: Record<string, "premium" | "vip"> = {
  price_1TitvJA98FQggGVoYT8S6PAa: "premium",
  price_1TitvlA98FQggGVoViixZcSM: "vip",
};

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json" },
  });

serve(async (req) => {
  if (req.method !== "POST") return json({ error: "Method not allowed" }, 405);

  const stripeSecret = Deno.env.get("STRIPE_SECRET_KEY");
  const webhookSecret = Deno.env.get("STRIPE_WEBHOOK_SECRET");
  const supabaseUrl = Deno.env.get("SUPABASE_URL");
  const serviceRoleKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");

  if (!stripeSecret || !webhookSecret || !supabaseUrl || !serviceRoleKey) {
    console.error("[stripe-webhook] Required secrets are not configured");
    return json({ error: "Webhook is not configured" }, 500);
  }

  const signature = req.headers.get("stripe-signature");
  if (!signature) return json({ error: "Missing Stripe signature" }, 400);

  const rawBody = await req.text();
  const stripe = new Stripe(stripeSecret, { apiVersion: "2025-08-27.basil" });

  let event: Stripe.Event;
  try {
    const cryptoProvider = Stripe.createSubtleCryptoProvider();
    event = await stripe.webhooks.constructEventAsync(
      rawBody,
      signature,
      webhookSecret,
      undefined,
      cryptoProvider,
    );
  } catch (error) {
    console.error("[stripe-webhook] Signature verification failed:", (error as Error).message);
    return json({ error: "Invalid webhook signature" }, 400);
  }

  const admin = createClient(supabaseUrl, serviceRoleKey, {
    auth: { persistSession: false },
  });

  try {
    let subscription: Stripe.Subscription | null = null;

    if (
      event.type === "customer.subscription.created" ||
      event.type === "customer.subscription.updated" ||
      event.type === "customer.subscription.deleted"
    ) {
      subscription = event.data.object as Stripe.Subscription;
    } else if (event.type === "checkout.session.completed") {
      const session = event.data.object as Stripe.Checkout.Session;
      if (session.mode === "subscription" && session.subscription) {
        const subscriptionId =
          typeof session.subscription === "string" ? session.subscription : session.subscription.id;
        subscription = await stripe.subscriptions.retrieve(subscriptionId);
      }
    } else {
      return json({ received: true, ignored: true });
    }

    if (!subscription) return json({ received: true, ignored: true });

    const subscriptionAny = subscription as any;
    const customerId =
      typeof subscription.customer === "string"
        ? subscription.customer
        : subscription.customer?.id;

    if (!customerId) {
      console.error("[stripe-webhook] Subscription has no customer", subscription.id);
      return json({ error: "Subscription customer is missing" }, 400);
    }

    let userId =
      subscription.metadata?.supabase_user_id ||
      subscriptionAny.metadata?.user_id ||
      null;

    if (!userId) {
      const customer = await stripe.customers.retrieve(customerId);
      if (!("deleted" in customer && customer.deleted)) {
        userId = customer.metadata?.supabase_user_id || null;
      }
    }

    // Never infer ownership from an email address.
    if (!userId) {
      console.error("[stripe-webhook] Ignoring subscription without Supabase user metadata", subscription.id);
      return json({ received: true, ignored: true, reason: "missing_user_metadata" });
    }

    const firstItem = subscription.items.data[0];
    const productValue = firstItem?.price?.product as unknown;
    const productId =
      typeof productValue === "string"
        ? productValue
        : (productValue as { id?: string } | null)?.id || "";
    const priceId = firstItem?.price?.id || "";
    // requested_tier is added by the authenticated checkout function and is covered
    // by Stripe's verified webhook signature. Validate it before falling back to legacy IDs.
    const requestedTier = subscription.metadata?.requested_tier;
    const tier =
      requestedTier === "vip" || requestedTier === "premium"
        ? requestedTier
        : PRODUCT_TO_TIER[productId] || PRICE_TO_TIER[priceId] || "free";
    const periodEndSeconds =
      firstItem?.current_period_end ??
      subscriptionAny.current_period_end ??
      null;
    const periodEnd = periodEndSeconds
      ? new Date(periodEndSeconds * 1000).toISOString()
      : null;

    const { error } = await admin.rpc("apply_verified_subscription_event", {
      p_event_id: event.id,
      p_event_created: event.created,
      p_user_id: userId,
      p_customer_id: customerId,
      p_subscription_id: subscription.id,
      p_tier: tier,
      p_status: subscription.status,
      p_current_period_end: periodEnd,
      p_cancel_at_period_end: subscription.cancel_at_period_end ?? false,
    });

    if (error) {
      console.error("[stripe-webhook] Entitlement write failed:", error.message);
      return json({ error: "Unable to apply subscription event" }, 500);
    }

    return json({ received: true });
  } catch (error) {
    console.error("[stripe-webhook] Processing error:", (error as Error).message);
    return json({ error: "Webhook processing failed" }, 500);
  }
});
