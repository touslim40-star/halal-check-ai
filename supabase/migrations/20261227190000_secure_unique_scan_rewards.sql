-- Award small, non-cash in-app points for distinct successful product scans.
-- The server limits rewards to three unique products per UTC day, even for paid tiers.
CREATE TABLE IF NOT EXISTS public.scan_reward_events (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  reward_date date NOT NULL,
  scan_fingerprint text NOT NULL,
  points_awarded integer NOT NULL DEFAULT 5 CHECK (points_awarded = 5),
  created_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT scan_reward_events_unique_product_per_day UNIQUE (user_id, reward_date, scan_fingerprint)
);

CREATE INDEX IF NOT EXISTS scan_reward_events_user_date_idx
  ON public.scan_reward_events (user_id, reward_date DESC);

ALTER TABLE public.scan_reward_events ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Users can read their own scan reward events" ON public.scan_reward_events;
CREATE POLICY "Users can read their own scan reward events"
  ON public.scan_reward_events FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

REVOKE INSERT, UPDATE, DELETE ON public.scan_reward_events FROM anon, authenticated;
GRANT SELECT ON public.scan_reward_events TO authenticated;

CREATE OR REPLACE FUNCTION public.award_scan_reward(
  p_user_id uuid,
  p_scan_fingerprint text
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_today date := (now() AT TIME ZONE 'UTC')::date;
  v_count integer;
  v_total integer;
  v_inserted uuid;
BEGIN
  IF auth.role() <> 'service_role'
     OR p_user_id IS NULL
     OR p_scan_fingerprint IS NULL
     OR length(p_scan_fingerprint) <> 64
     OR p_scan_fingerprint !~ '^[a-f0-9]{64}$' THEN
    RAISE EXCEPTION 'forbidden';
  END IF;

  -- Serialize reward decisions for a user to prevent concurrent duplicate awards.
  PERFORM pg_advisory_xact_lock(hashtextextended(p_user_id::text, 0));

  IF EXISTS (
    SELECT 1 FROM public.scan_reward_events
    WHERE user_id = p_user_id
      AND reward_date = v_today
      AND scan_fingerprint = p_scan_fingerprint
  ) THEN
    SELECT points INTO v_total FROM public.user_points WHERE user_id = p_user_id;
    RETURN jsonb_build_object('awarded', false, 'reason', 'already_rewarded', 'points', 0, 'total_points', COALESCE(v_total, 0));
  END IF;

  SELECT count(*) INTO v_count
  FROM public.scan_reward_events
  WHERE user_id = p_user_id AND reward_date = v_today;

  IF v_count >= 3 THEN
    SELECT points INTO v_total FROM public.user_points WHERE user_id = p_user_id;
    RETURN jsonb_build_object('awarded', false, 'reason', 'daily_reward_cap', 'points', 0, 'total_points', COALESCE(v_total, 0));
  END IF;

  INSERT INTO public.scan_reward_events (user_id, reward_date, scan_fingerprint)
  VALUES (p_user_id, v_today, p_scan_fingerprint)
  ON CONFLICT (user_id, reward_date, scan_fingerprint) DO NOTHING
  RETURNING id INTO v_inserted;

  IF v_inserted IS NULL THEN
    SELECT points INTO v_total FROM public.user_points WHERE user_id = p_user_id;
    RETURN jsonb_build_object('awarded', false, 'reason', 'already_rewarded', 'points', 0, 'total_points', COALESCE(v_total, 0));
  END IF;

  INSERT INTO public.user_points (user_id, points, streak_days, total_scans, level)
  VALUES (p_user_id, 5, 0, 1, 1)
  ON CONFLICT (user_id) DO UPDATE
    SET points = COALESCE(public.user_points.points, 0) + 5,
        total_scans = COALESCE(public.user_points.total_scans, 0) + 1,
        level = floor((COALESCE(public.user_points.points, 0) + 5) / 100.0)::integer + 1,
        updated_at = now();

  SELECT points INTO v_total FROM public.user_points WHERE user_id = p_user_id;

  RETURN jsonb_build_object(
    'awarded', true,
    'reason', 'successful_unique_scan',
    'points', 5,
    'total_points', COALESCE(v_total, 0),
    'daily_reward_count', v_count + 1,
    'daily_reward_limit', 3
  );
END;
$$;

REVOKE ALL ON FUNCTION public.award_scan_reward(uuid, text) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.award_scan_reward(uuid, text) TO service_role;
