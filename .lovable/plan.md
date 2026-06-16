
# HalalCheck AI — Phased Build Plan

Your request covers ~80 distinct features (Marketplace, AR, Blockchain, Social Network, Travel, etc.). Building all of it in one shot would take weeks of compute, hundreds of credits, and produce broken/half-finished features. Instead, I'll ship it in **4 phases**, each phase fully working before the next.

I'll start **Phase 1** as soon as you approve. Tell me to "continue" after each phase to move to the next.

---

## Phase 1 — Foundation & Monetization (start now)

Goal: fix money + auth + premium UX. Highest ROI.

1. **Subscription tiers (replace current $1/mo)**
   - Free: 5 scans/day
   - Premium $9.99/year (unlimited scans, no ads, history, AI explanations)
   - VIP $29.99/year (personal AI, priority, exclusive content, VIP badge)
   - 3 Stripe prices + updated `create-checkout` + tier detection in `check-subscription`
2. **Daily scan limit enforcement** for free users (Supabase counter in `user_points`)
3. **Universal login**: Google (already added) + Apple sign-in + phone OTP
4. **Premium UI polish**: glassmorphism cards, smooth page transitions, hero animations on Index, refined Pricing page
5. **Smart notifications setup**: in-app notification center table + UI bell icon (web push deferred to Phase 4)

## Phase 2 — AI & Database Power

1. **Smart Scan 360°**: voice search (Web Speech API), OCR ingredient label scanning (Gemini vision), multi-product detection in one photo
2. **Product comparison** page (side-by-side 2 products)
3. **Halal Assistant upgrade**: conversation memory in Supabase, personalized recommendations based on scan history, ingredient translation
4. **E-Number encyclopedia** expansion + brand pages + transparency score per company

## Phase 3 — Community & Travel

1. **Community/Social**: user profiles with avatars, follow system, public scan feed, photo uploads, reviews, leaderboards (extend existing `community_products`)
2. **Halal Directory upgrade** → Travel Mode: mosques, halal restaurants by GPS, country tips, offline guides
3. **Gamification expansion**: referral rewards (+free premium days), mystery boxes, seasonal events, badges

## Phase 4 — Marketplace & Advanced

1. **Halal Marketplace**: company stores, products, coupons, ratings, affiliate links, Stripe Connect for sellers
2. **Smart alerts**: ingredient-change notifications, web push (service worker)
3. **AR overlay** (camera preview with halal verdict floating over product) — experimental
4. **Global halal search engine** + statistics dashboard

---

## Explicitly deferred / not feasible

- **Blockchain traceability** — requires partnerships with manufacturers; not buildable as frontend code
- **Smart refrigerator / wearable integration** — requires hardware partnerships + native apps
- **Facebook, X, Microsoft login** — not natively supported by Lovable Cloud; only Google + Apple supported without major rework
- **"Millions of products" database** — we'll integrate Open Food Facts API (already in plan); we won't manually seed millions of rows

---

## Technical notes (Phase 1)

- New Stripe prices created via Stripe MCP; price IDs stored as constants in `src/lib/pricing.ts`
- `check-subscription` returns `tier: "free" | "premium" | "vip"` based on Stripe product ID
- New table `scan_limits(user_id, scan_date, count)` with RLS + GRANTs; client checks before AI call
- Apple sign-in via `lovable.auth.signInWithOAuth("apple", ...)`
- Phone OTP via `supabase.auth.signInWithOtp({ phone })`
- Glassmorphism via Tailwind: `backdrop-blur-xl bg-white/10 border border-white/20` tokens added to `index.css`
- Notification center: new `notifications` table + bell icon in `AppHeader` with unread badge

Approve this plan and I'll start Phase 1 immediately. After Phase 1 ships and works, reply "Phase 2" to continue.
