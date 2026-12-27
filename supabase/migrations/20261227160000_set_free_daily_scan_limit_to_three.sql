-- Free accounts are limited to three scan attempts per UTC day.
-- Paid access remains unlimited only when the verified webhook entitlement is active.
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
  IF auth.role() <> 'service_role'
     OR p_user_id IS NULL
     OR p_verified_tier IS NULL
     OR p_verified_tier NOT IN ('free', 'premium', 'vip') THEN
    RAISE EXCEPTION 'forbidden';
  END IF;

  v_limit := CASE
    WHEN p_verified_tier IN ('premium', 'vip') THEN 2147483647
    ELSE 3
  END;

  INSERT INTO public.scan_limits (user_id, scan_date, count)
  VALUES (p_user_id, (now() AT TIME ZONE 'UTC')::date, 1)
  ON CONFLICT (user_id, scan_date)
  DO UPDATE
    SET count = public.scan_limits.count + 1
    WHERE public.scan_limits.count < v_limit
  RETURNING count INTO v_count;

  IF v_count IS NULL THEN
    RETURN jsonb_build_object('allowed', false, 'limit', v_limit);
  END IF;

  RETURN jsonb_build_object('allowed', true, 'count', v_count, 'limit', v_limit);
END;
$$;

REVOKE ALL ON FUNCTION public.consume_scan_quota(uuid, text)
  FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.consume_scan_quota(uuid, text)
  TO service_role;
