import Stripe from "https://esm.sh/stripe@18.5.0";

/**
 * Resolve the Stripe customer that belongs to this signed-in account.
 * Ownership is bound to the account id (customer or subscription metadata),
 * never to the email alone, so claiming someone's email grants nothing.
 */
export async function findCustomerForUser(stripe: Stripe, userId: string, email: string): Promise<string | null> {
  const tagged = await stripe.customers.search({ query: `metadata['supabase_user_id']:'${userId}'`, limit: 1 });
  if (tagged.data[0]) return tagged.data[0].id;

  // Legacy customers: accept only if one of their subscriptions was created by this account.
  const byEmail = await stripe.customers.list({ email, limit: 10 });
  for (const c of byEmail.data) {
    const subs = await stripe.subscriptions.list({ customer: c.id, status: "all", limit: 20 });
    if (subs.data.some((s) => s.metadata?.supabase_user_id === userId)) {
      await stripe.customers.update(c.id, { metadata: { supabase_user_id: userId } });
      return c.id;
    }
  }
  return null;
}
