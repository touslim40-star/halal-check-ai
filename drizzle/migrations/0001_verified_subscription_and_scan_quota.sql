-- 1. Only the server may change a user's plan
CREATE OR REPLACE FUNCTION public.protect_subscription_tier()
RETURNS trigger LANGUAGE plpgsql SET search_path TO 'public' AS $$
BEGIN
  IF NEW.subscription_tier IS DISTINCT FROM OLD.subscription_tier
     AND COALESCE(auth.role(), '') <> 'service_role' THEN
    NEW.subscription_tier := OLD.subscription_tier;
  END IF;
  RETURN NEW;
END; $$;
DROP TRIGGER IF EXISTS protect_subscription_tier ON public.profiles;
CREATE TRIGGER protect_subscription_tier BEFORE UPDATE ON public.profiles
FOR EACH ROW EXECUTE FUNCTION public.protect_subscription_tier();

-- 2. Scan counters: read-only for users, written only by consume_scan
DROP POLICY IF EXISTS "users_own_scan_limits" ON public.scan_limits;
REVOKE INSERT, UPDATE, DELETE ON public.scan_limits FROM authenticated, anon;
CREATE POLICY "Users read own scan limits" ON public.scan_limits FOR SELECT TO authenticated USING (auth.uid() = user_id);

CREATE OR REPLACE FUNCTION public.consume_scan(_user_id uuid, _limit integer DEFAULT 5)
RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public' AS $$
DECLARE
  t text; today date := (now() at time zone 'utc')::date; used integer;
BEGIN
  SELECT COALESCE(subscription_tier,'free') INTO t FROM public.profiles WHERE user_id = _user_id;
  IF t IN ('premium','vip') THEN
    RETURN jsonb_build_object('allowed', true, 'tier', t, 'remaining', -1);
  END IF;
  INSERT INTO public.scan_limits (user_id, scan_date, count) VALUES (_user_id, today, 1)
  ON CONFLICT (user_id, scan_date) DO UPDATE SET count = public.scan_limits.count + 1
    WHERE public.scan_limits.count < _limit
  RETURNING count INTO used;
  IF used IS NULL THEN
    RETURN jsonb_build_object('allowed', false, 'tier', COALESCE(t,'free'), 'remaining', 0);
  END IF;
  RETURN jsonb_build_object('allowed', true, 'tier', COALESCE(t,'free'), 'remaining', _limit - used);
END; $$;
REVOKE ALL ON FUNCTION public.consume_scan(uuid, integer) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.consume_scan(uuid, integer) TO service_role;

-- 3. One-time bonus points per paid subscription (never twice)
CREATE UNIQUE INDEX IF NOT EXISTS reward_claims_subscription_once
  ON public.reward_claims (user_id, claim_key) WHERE kind = 'subscription';

CREATE OR REPLACE FUNCTION public.grant_subscription_bonus(_user_id uuid, _subscription_id text, _points integer, _tier text)
RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public' AS $$
DECLARE inserted boolean := false;
BEGIN
  INSERT INTO public.reward_claims (user_id, kind, claim_key, points_awarded, label)
  VALUES (_user_id, 'subscription', _subscription_id, GREATEST(_points,0), 'subscription_' || _tier)
  ON CONFLICT DO NOTHING RETURNING true INTO inserted;
  IF inserted IS NOT TRUE THEN
    RETURN jsonb_build_object('awarded', false, 'reason', 'already_claimed');
  END IF;
  INSERT INTO public.user_points (user_id) VALUES (_user_id) ON CONFLICT DO NOTHING;
  UPDATE public.user_points
  SET points = COALESCE(points,0) + GREATEST(_points,0),
      level = GREATEST(1, ((COALESCE(points,0) + GREATEST(_points,0)) / 100) + 1)
  WHERE user_id = _user_id;
  RETURN jsonb_build_object('awarded', true, 'points', _points);
END; $$;
REVOKE ALL ON FUNCTION public.grant_subscription_bonus(uuid, text, integer, text) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.grant_subscription_bonus(uuid, text, integer, text) TO service_role;