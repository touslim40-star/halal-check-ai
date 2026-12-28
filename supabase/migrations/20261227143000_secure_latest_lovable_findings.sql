-- Close the latest Lovable findings without trusting browser-managed entitlement state.
-- Paid access is provisioned only by signed Stripe webhooks and re-checked server-side.

CREATE TABLE IF NOT EXISTS public.subscription_entitlements (
  user_id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  stripe_customer_id text NOT NULL,
  stripe_subscription_id text NOT NULL UNIQUE,
  tier text NOT NULL CHECK (tier IN ('free', 'premium', 'vip')),
  status text NOT NULL,
  current_period_end timestamptz,
  cancel_at_period_end boolean NOT NULL DEFAULT false,
  last_event_created bigint NOT NULL,
  updated_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.subscription_entitlements ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON TABLE public.subscription_entitlements FROM PUBLIC, anon, authenticated;
GRANT ALL ON TABLE public.subscription_entitlements TO service_role;

CREATE TABLE IF NOT EXISTS public.stripe_webhook_events (
  event_id text PRIMARY KEY,
  event_created bigint NOT NULL,
  processed_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.stripe_webhook_events ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON TABLE public.stripe_webhook_events FROM PUBLIC, anon, authenticated;
GRANT ALL ON TABLE public.stripe_webhook_events TO service_role;

CREATE OR REPLACE FUNCTION public.apply_verified_subscription_event(
  p_event_id text,
  p_event_created bigint,
  p_user_id uuid,
  p_customer_id text,
  p_subscription_id text,
  p_tier text,
  p_status text,
  p_current_period_end timestamptz,
  p_cancel_at_period_end boolean
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_inserted_event text;
  v_tier text;
BEGIN
  IF auth.role() <> 'service_role'
     OR p_event_id IS NULL OR p_event_id = ''
     OR p_event_created IS NULL
     OR p_user_id IS NULL
     OR p_customer_id IS NULL OR p_customer_id = ''
     OR p_subscription_id IS NULL OR p_subscription_id = '' THEN
    RAISE EXCEPTION 'forbidden or invalid subscription event';
  END IF;

  v_tier := CASE
    WHEN p_status IN ('active', 'trialing')
      AND p_current_period_end IS NOT NULL
      AND p_current_period_end > now()
      AND p_tier IN ('premium', 'vip')
    THEN p_tier
    ELSE 'free'
  END;

  INSERT INTO public.stripe_webhook_events (event_id, event_created)
  VALUES (p_event_id, p_event_created)
  ON CONFLICT (event_id) DO NOTHING
  RETURNING event_id INTO v_inserted_event;

  IF v_inserted_event IS NULL THEN
    RETURN jsonb_build_object('applied', false, 'reason', 'duplicate_event');
  END IF;

  INSERT INTO public.subscription_entitlements (
    user_id, stripe_customer_id, stripe_subscription_id, tier, status,
    current_period_end, cancel_at_period_end, last_event_created, updated_at
  )
  VALUES (
    p_user_id, p_customer_id, p_subscription_id, v_tier, p_status,
    p_current_period_end, COALESCE(p_cancel_at_period_end, false), p_event_created, now()
  )
  ON CONFLICT (user_id) DO UPDATE SET
    stripe_customer_id = EXCLUDED.stripe_customer_id,
    stripe_subscription_id = EXCLUDED.stripe_subscription_id,
    tier = EXCLUDED.tier,
    status = EXCLUDED.status,
    current_period_end = EXCLUDED.current_period_end,
    cancel_at_period_end = EXCLUDED.cancel_at_period_end,
    last_event_created = EXCLUDED.last_event_created,
    updated_at = now()
  WHERE EXCLUDED.last_event_created >= public.subscription_entitlements.last_event_created;

  RETURN jsonb_build_object('applied', true, 'tier', v_tier);
END;
$$;

REVOKE ALL ON FUNCTION public.apply_verified_subscription_event(
  text, bigint, uuid, text, text, text, text, timestamptz, boolean
) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.apply_verified_subscription_event(
  text, bigint, uuid, text, text, text, text, timestamptz, boolean
) TO service_role;

-- Only the service-role Edge Functions may decide whether a scan is unlimited.
DROP FUNCTION IF EXISTS public.consume_scan_quota(uuid);
CREATE OR REPLACE FUNCTION public.consume_scan_quota(
  p_user_id uuid,
  p_verified_tier text
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_limit integer;
  v_count integer;
BEGIN
  IF auth.role() <> 'service_role' OR p_user_id IS NULL
     OR p_verified_tier NOT IN ('free', 'premium', 'vip') THEN
    RAISE EXCEPTION 'forbidden';
  END IF;

  v_limit := CASE WHEN p_verified_tier IN ('premium', 'vip') THEN 2147483647 ELSE 5 END;

  INSERT INTO public.scan_limits (user_id, scan_date, count)
  VALUES (p_user_id, (now() AT TIME ZONE 'UTC')::date, 1)
  ON CONFLICT (user_id, scan_date)
  DO UPDATE SET count = public.scan_limits.count + 1
  WHERE public.scan_limits.count < v_limit
  RETURNING count INTO v_count;

  IF v_count IS NULL THEN
    RETURN jsonb_build_object('allowed', false, 'limit', v_limit);
  END IF;

  RETURN jsonb_build_object('allowed', true, 'count', v_count, 'limit', v_limit);
END;
$$;

REVOKE ALL ON FUNCTION public.consume_scan_quota(uuid, text) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.consume_scan_quota(uuid, text) TO service_role;

-- Do not let authenticated clients invoke legacy quota/reward/offline redemption RPCs.
DO $$
DECLARE
  v_function record;
BEGIN
  FOR v_function IN
    SELECT n.nspname, p.proname, pg_get_function_identity_arguments(p.oid) AS args
    FROM pg_proc p
    JOIN pg_namespace n ON n.oid = p.pronamespace
    WHERE n.nspname = 'public'
      AND p.prokind = 'f'
      AND p.proname IN ('consume_scan', 'award_referral_if_eligible', 'unlock_offline_with_points')
  LOOP
    EXECUTE format(
      'REVOKE ALL ON FUNCTION %I.%I(%s) FROM PUBLIC, anon, authenticated',
      v_function.nspname, v_function.proname, v_function.args
    );
  END LOOP;
END;
$$;

-- Prevent users from changing a vote's target/product after insertion.
DROP POLICY IF EXISTS "Users update own votes" ON public.community_votes;
REVOKE UPDATE ON TABLE public.community_votes FROM PUBLIC, anon, authenticated;
DROP POLICY IF EXISTS "Users update own products safe cols" ON public.community_products;
DROP POLICY IF EXISTS "Users update own products" ON public.community_products;
REVOKE UPDATE ON TABLE public.community_products FROM PUBLIC, anon, authenticated;

-- Referrals, authoritative points, and subscription state are server-owned.
REVOKE INSERT, UPDATE, DELETE ON TABLE public.referrals FROM PUBLIC, anon, authenticated;
REVOKE INSERT, UPDATE, DELETE ON TABLE public.user_points FROM PUBLIC, anon, authenticated;
REVOKE INSERT, DELETE ON TABLE public.profiles FROM PUBLIC, anon, authenticated;
REVOKE UPDATE ON TABLE public.profiles FROM PUBLIC, anon, authenticated;
GRANT UPDATE (display_name, avatar_url, country, preferred_language)
  ON TABLE public.profiles TO authenticated;

-- The offline client feature has no secure entitlement proof. Disable its redemption RPC.
REVOKE ALL ON FUNCTION public.unlock_offline_with_points() FROM PUBLIC, anon, authenticated, service_role;
REVOKE ALL ON FUNCTION public.award_referral_if_eligible() FROM PUBLIC, anon, authenticated, service_role;

-- Apply a second layer of protection to sensitive tables/functions created by
-- dashboard SQL snapshots that are present in the database but not tracked in Git.
DO $$
DECLARE
  v_table record;
  v_function record;
BEGIN
  FOR v_table IN
    SELECT n.nspname, c.relname
    FROM pg_class c
    JOIN pg_namespace n ON n.oid = c.relnamespace
    WHERE n.nspname = 'public'
      AND c.relkind IN ('r', 'p')
      AND (
        c.relname ~* '(user_roles?|admin|money|balance|wallet|wins?|winners?|prizes?|payout|payments?)'
        OR EXISTS (
          SELECT 1
          FROM pg_attribute a
          WHERE a.attrelid = c.oid
            AND a.attnum > 0
            AND NOT a.attisdropped
            AND a.attname ~* '^(role|role_id|is_admin|admin|balance|money|wallet|win|winner|won|prize|payout|cash|points|subscription_tier|offline_unlocked)$'
        )
      )
  LOOP
    EXECUTE format(
      'REVOKE INSERT, UPDATE, DELETE ON TABLE %I.%I FROM PUBLIC, anon, authenticated',
      v_table.nspname, v_table.relname
    );
  END LOOP;

  FOR v_function IN
    SELECT n.nspname, p.proname, pg_get_function_identity_arguments(p.oid) AS args
    FROM pg_proc p
    JOIN pg_namespace n ON n.oid = p.pronamespace
    WHERE n.nspname = 'public'
      AND p.prokind = 'f'
      AND p.prosecdef
      AND p.proname ~* '(role|admin|money|balance|wallet|win|winner|prize|payout|award|grant)'
  LOOP
    EXECUTE format(
      'REVOKE ALL ON FUNCTION %I.%I(%s) FROM PUBLIC, anon, authenticated',
      v_function.nspname, v_function.proname, v_function.args
    );
    EXECUTE format(
      'GRANT EXECUTE ON FUNCTION %I.%I(%s) TO service_role',
      v_function.nspname, v_function.proname, v_function.args
    );
  END LOOP;
END;
$$;

-- Keep these two high-risk RPCs unavailable even to generic dynamic grants.
REVOKE ALL ON FUNCTION public.unlock_offline_with_points() FROM PUBLIC, anon, authenticated, service_role;
REVOKE ALL ON FUNCTION public.award_referral_if_eligible() FROM PUBLIC, anon, authenticated, service_role;

-- Preserve only the intended profile presentation edits after broad table revokes.
GRANT UPDATE (display_name, avatar_url, country, preferred_language)
  ON TABLE public.profiles TO authenticated;
