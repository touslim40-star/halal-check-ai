# Security rollout: latest Lovable findings

This branch is a staged security patch. It is **not production-ready until the database migration, Edge Functions, Stripe webhook, and regression checks have all been deployed and verified**.

## Changes in this branch

- Paid entitlement reads now come from `subscription_entitlements`, not the user-editable profile tier or browser storage.
- The `check-subscription` endpoint is read-only. It cannot mint points or create paid access.
- The `stripe-webhook` function verifies Stripe's signature against the raw request body before applying subscription events.
- Both product scan endpoints and Mohammed AI require a current verified entitlement. Free users receive **three scan attempts per UTC day**; Premium/VIP users receive unlimited attempts only while a verified entitlement is active.
- Offline scanning/advice is temporarily disabled because local browser state cannot reliably protect a paid offline feature.
- Client-side edits to points, referrals, scan records, community vote counts/status, profile entitlements, and sensitive role/money/win tables are restricted.
- Referral payouts remain disabled pending a reliable anti-abuse verification flow.

## Required deployment order

1. Review and apply `supabase/migrations/20261227143000_secure_latest_lovable_findings.sql` to the intended Supabase project.
2. Deploy these Edge Functions: `stripe-webhook`, `check-subscription`, `scan-verify`, `analyze-product`, and `chat-mohammed-ai`.
3. Configure the Supabase secret `STRIPE_WEBHOOK_SECRET` using the webhook signing secret from the matching Stripe endpoint. Do not put secrets in Git or client code.
4. In Stripe, create a webhook endpoint pointing to:

   `https://wyyzmcyjayqgnulraoio.supabase.co/functions/v1/stripe-webhook`

   Subscribe to:
   - `checkout.session.completed`
   - `customer.subscription.created`
   - `customer.subscription.updated`
   - `customer.subscription.deleted`

5. Resend/replay the latest relevant subscription event for each existing active subscriber so the new entitlement table is populated. Until this is done, paid features intentionally fail closed and may show as Free.
6. Verify the positive and negative cases below, then run Lovable's security scan again.

## Minimum regression checks

- A Free account can make no more than three server-side scan attempts per UTC day; failed AI attempts may still consume quota because quota is reserved before analysis.
- A Premium/VIP account with a current webhook-backed entitlement can scan and use Mohammed AI.
- Expired, canceled, missing, or invalid entitlements cannot access unlimited scans or paid AI.
- Calling `check-subscription` repeatedly never grants or extends an entitlement.
- An authenticated browser cannot update points, achievements, referrals, subscription fields, offline unlocks, vote targets, vote counts, or community-product status.
- Offline scan/advice controls are not available in the client.
- Replaying the same Stripe event is idempotent.

## Known limitations

- The Lovable audit's `security-database-snapshot/349bc2990182890fd061588bebb658319c8013fa9a5a0efc39263090c6896781.sql` file was not present in the Git repository tree available for this review. The migration includes a catalog-based second-layer guard for sensitive public tables and SECURITY DEFINER functions, but the exact snapshot objects still need review and a new Lovable scan after migration.
- Existing active subscriptions must be replayed into the new entitlement table before deploying the entitlement gate to production, or legitimate paying users will temporarily be treated as Free.
- Offline mode is disabled until a secure, server-issued offline license design is implemented.
- No production migration or live payment was executed as part of this code change.
