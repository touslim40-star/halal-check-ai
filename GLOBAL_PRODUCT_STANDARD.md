# HalalCheck AI — Global Product Standard

This document defines the product and engineering acceptance criteria for the global release. It is not a claim that every item is already implemented.

## Product promise
Help people understand ingredients and make informed halal-related choices. Never present an AI guess as a religious ruling or guarantee. Every result must distinguish verified facts, likely interpretations, unknown origin, and conflicting evidence.

## 1. Scan quality and trust
- Accept barcode, ingredient-label photo, and pasted ingredient text.
- Normalize ingredient names across Arabic, French, and English while preserving the original label text.
- Show the matched product identity, source name, source date where available, and whether evidence is direct or inferred.
- For each ingredient show: status (known concern / likely permissible / needs verification / insufficient data), reason, and evidence.
- Display confidence as an explanation of evidence quality, not as a probability of halal status.
- If sources conflict, the label is incomplete, or an additive has multiple possible origins, return "Needs verification" rather than a definitive verdict.
- Never invent a certification, source, manufacturer, or ingredient origin.
- Provide a clear rescan/edit path and let users report an incorrect product match.
- Add regression tests for blurry labels, mixed-language labels, unknown E-numbers, ambiguous animal-derived additives, duplicate barcodes, and conflicting sources.

## 2. Rewards — server-authoritative ledger
- Use an append-only points ledger; never let the browser directly set a user's balance.
- Every reward event must have a unique idempotency key and server-side eligibility check.
- Define daily caps, abuse/rate limits, expiry policy (if any), and an auditable reversal process.
- Reward meaningful actions only: verified account milestones, useful product corrections accepted by moderators, and legitimate referrals after eligibility checks.
- Do not reward repeated scans, repeated account creation, self-referrals, or unverified claims.
- Show users a transparent history: earned, spent, pending, reversed, and current balance.
- Points may unlock clearly described in-app conveniences; they must not buy or influence halal verdicts.
- Keep leaderboards optional and privacy-preserving. No public display of email or full identity.

## 3. Subscriptions — one source of truth
- Keep Free, Premium, and VIP only if each tier has distinct, documented benefits.
- The server must verify payment-provider webhooks and maintain entitlements; client profile fields are never proof of payment.
- Handle trial, active, grace period, past due, canceled, refunded, and expired states.
- Provide restore/manage subscription actions and explain renewal terms before checkout.
- Do not advertise "unlimited" unless backend capacity and abuse controls support it.
- Do not publish prices or currencies until the owner confirms the commercial model and payment availability in target countries.
- Never remove existing paid access during migration; reconcile existing subscriptions before enforcing new entitlement checks.

## 4. Global home experience
- Make the primary action "Scan a product" the strongest visual element.
- Offer three equally understandable paths: photo, barcode, and manual ingredients.
- Put product search immediately after the scan action.
- Show a compact scan quota/account status and a single clear upgrade entry point.
- Remove ad placements and ad-network scripts; keep optional voluntary support clearly separate from product functionality.
- Use responsive layouts, accessible contrast, keyboard focus, reduced-motion support, and RTL/LTR layouts.
- Keep Arabic, French, and English copy complete and consistent; use locale-aware number/date formatting.

## 5. Global readiness
- Add privacy policy, terms, data deletion/export process, contact/support, and transparent methodology pages.
- Minimize stored images and define retention/deletion behavior before launch.
- Add monitoring for scan failures, latency, source coverage, subscription webhook failures, and reward anomalies.
- Test on low-bandwidth mobile networks and small screens.
- Release by stages: internal tests, limited beta, then public rollout after security review and production migration checks.

## Release blockers
1. Run install, type-check, lint, unit tests, and production build.
2. Apply and verify database migrations in staging before production.
3. Test webhook signature verification and all subscription lifecycle events.
4. Test reward-ledger authorization and replay protection.
5. Verify all external data-source licenses, attribution, and geographic coverage.
6. Complete privacy, security, and accessibility review.
