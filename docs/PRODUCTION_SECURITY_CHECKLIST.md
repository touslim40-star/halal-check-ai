# HalalCheck AI – Production security and billing checklist

This repository contains code changes only. The production Supabase project and Stripe account must be configured separately before real users are charged.

## Daily scan allowance

- Apply the migration `supabase/migrations/20261227160000_set_free_daily_scan_limit_to_three.sql` to the Supabase project.
- Deploy the updated `scan-verify` Edge Function.
- The server counts free scan attempts atomically by UTC date. Free accounts are capped at three attempts per day. Premium and VIP are unlimited only when the signed-webhook entitlement is active.
- The quota response includes the UTC reset time. The browser's remaining-count display is informational; the server is authoritative.

## Supabase Auth

The repository's `supabase/config.toml` sets a 12-character minimum, uppercase/lowercase/digit/symbol requirements, email confirmation, and secure password-change defaults. These are not effective on the hosted project until the Auth configuration is applied there. From the repository root, link the intended project and review the displayed target before pushing the configuration. With Supabase CLI v3, use `supabase link wyyzmcyjayqgnulraoio` followed by `supabase config push --remote wyyzmcyjayqgnulraoio`; inspect the proposed changes and confirm only when the project target is correct. The Dashboard's Authentication settings can also be used to verify the final values.

In the hosted Supabase Dashboard, verify:
- Email confirmations are enabled.
- Minimum password length is 12.
- Password requirements include uppercase, lowercase, digits, and symbols.
- Leaked-password protection is enabled when available on the project's plan.
- Password-change reauthentication and current-password confirmation are enabled.
- MFA is enabled for project administrators and considered for end users.
- Auth rate limits and email/SMS providers are configured for production.

The sign-up page also checks the new-password rules in the browser. Browser checks alone are not a security boundary; the hosted Auth settings enforce the rule for API requests too.

## Stripe subscription prices

Create recurring prices in Stripe with these exact values, then put only their Price IDs in Supabase Edge Function secrets:

| Plan code | Display amount | Recurrence | Required secret |
| --- | ---: | --- | --- |
| `monthly_199` | USD 1.99 | Monthly | `STRIPE_PRICE_MONTHLY_199` |
| `premium_monthly_299` | USD 2.99 | Monthly | `STRIPE_PRICE_PREMIUM_MONTHLY_299` |
| `premium_annual_999` | USD 9.99 | Yearly | `STRIPE_PRICE_PREMIUM_ANNUAL_999` |
| `vip_annual_2999` | USD 29.99 | Yearly | `STRIPE_PRICE_VIP_ANNUAL_2999` |

The checkout function verifies that each Price is active, denominated in USD, and has the exact configured amount and billing interval. It refuses checkout if a Price ID is missing or does not match. The Premium annual plan has a legacy Price ID fallback in code; verify in Stripe that it is truly USD 9.99/year before launch.

The $1.99/month and $2.99/month cards currently grant the same Premium entitlement and the same paid features. The VIP plan is configured as an annual $29.99 subscription. Confirm that the matching Stripe Price exists before enabling live sales.

Required existing server secrets:
- `STRIPE_SECRET_KEY`
- `STRIPE_WEBHOOK_SECRET`
- `SUPABASE_URL`
- `SUPABASE_SERVICE_ROLE_KEY`

Also configure the four Price ID secrets above. For VIP, create a new active USD 29.99/year recurring Price in Stripe and set its ID as `STRIPE_PRICE_VIP_ANNUAL_2999`; the previous $9.99 VIP Price ID is not used by the updated checkout function. Never put any secret, publishable or private API credential, service-role key, webhook signing secret, bank-card number, or CVV in Git, browser code, support chat, or screenshots.

## Deploy server code

Deploy the updated Supabase Edge Functions:
- `scan-verify`
- `create-checkout`
- `stripe-webhook`
- `check-subscription` (if its local code has changed)

Configure the Stripe webhook endpoint to point to the deployed `stripe-webhook` function and subscribe to the subscription lifecycle and checkout completion events handled by that function. Run test-mode payments first and verify that a successful payment creates a webhook-verified entitlement, while a failed, expired, or cancelled subscription does not retain paid access.

## Payment-card safety

Checkout is created as a Stripe-hosted Checkout Session. HalalCheck AI must not add card-number or CVV inputs to its own pages, store full card data, or log payment details. The app stores subscription/customer identifiers and entitlement state for access control. A hosted Checkout flow reduces the app's exposure to card data but does not guarantee that every part of the application is secure or automatically establish legal compliance.

## Final release checks

- Apply database migrations and confirm RLS is enabled on every user-data table with least-privilege policies.
- Deploy updated Edge Functions separately from the Lovable website build.
- Select the intended Git branch in Lovable and deploy the web app.
- Test a free account's fourth scan attempt and ensure it is blocked until UTC reset.
- Test each Stripe plan amount and interval in test mode, then confirm paid access arrives only after the signed webhook succeeds.
- Test cancelled/expired subscription access, password reset, email confirmation, data deletion requests, and sign-out on shared devices.
- Do not advertise offline AI image scanning: the present offline mode is a small local text ingredient reference. The photo is a visual prompt only; the image is not automatically OCR'd or analysed offline.


## Multilingual analysis and scan rewards

- The interface currently has Arabic, French, and English translations. The AI analysis output selector supports 30 languages in this release; this is a broad first phase, not a claim that every language and dialect is covered.
- The scan request validates the selected output-language code server-side. Open Food Facts lookup requests localized product and ingredient fields where that locale is available, then falls back to other available label fields.
- The scan analysis prompt now separates halal-source questions from health warnings, avoids declaring source-dependent ingredients haram without evidence, and asks for explanatory fields in the selected output language. The canonical `halal_status` remains Arabic for app compatibility.
- Apply `supabase/migrations/20261227190000_secure_unique_scan_rewards.sql` before deploying the updated `scan-verify` function. The migration creates a private reward-event ledger and a service-role-only RPC. A successful scan can earn 5 non-cash in-app points for a distinct product, with a maximum of 3 rewarded products per UTC day; duplicate products do not earn repeat points that day.
- Deploy the updated `scan-verify` Edge Function after applying both the scan-quota migration and scan-rewards migration. The new rewards UI reads the user's own reward events under RLS.
- Test concurrent repeated scans of one barcode, three distinct products, a fourth distinct product, invalid scans, and user isolation. Confirm no client can call the award RPC or insert reward events directly.

