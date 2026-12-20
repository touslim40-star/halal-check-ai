# Architecture rules
- Locate ingredient photo highlights with lazy, browser-only OCR on the exact uploaded image; never infer coordinates or reclassify analysis verdicts, so overlays remain evidence-based and server analysis stays unchanged.
- Keep home-screen installability manifest-only; do not register app-shell service workers without an explicit offline requirement, to avoid stale preview and authentication caches.
- Read the public leaderboard through a bounded security-definer summary function with no user identifiers; keep detailed points and vote reads owner-scoped to preserve community results without exposing personal records.- Resolve Stripe customers by the account id stored in Stripe metadata, never by email alone, because sign-up emails can be unverified.

- Persist scan assessments only from server analysis; attestations, certificates and scan rewards must reject client-written legacy results, to prevent fabricated evidence.
