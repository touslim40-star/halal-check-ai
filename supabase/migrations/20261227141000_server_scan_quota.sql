-- Atomic server-only scan quota. Free tier: 5 successful requests per UTC day.
CREATE OR REPLACE FUNCTION public.consume_scan_quota(p_user_id uuid)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_tier text;
  v_limit integer;
  v_count integer;
BEGIN
  IF auth.role() <> 'service_role' OR p_user_id IS NULL THEN
    RAISE EXCEPTION 'forbidden';
  END IF;

  SELECT subscription_tier INTO v_tier
  FROM public.profiles
  WHERE user_id = p_user_id;

  v_limit := CASE WHEN v_tier IN ('premium', 'vip') THEN 2147483647 ELSE 5 END;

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

REVOKE ALL ON FUNCTION public.consume_scan_quota(uuid) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.consume_scan_quota(uuid) TO service_role;
