
CREATE TABLE IF NOT EXISTS public.reward_claims (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  claim_date date not null default (now() at time zone 'utc')::date,
  kind text not null,
  claim_key text not null default '',
  points_awarded integer not null default 0,
  label text,
  created_at timestamptz not null default now(),
  unique (user_id, claim_date, kind, claim_key)
);

GRANT SELECT ON public.reward_claims TO authenticated;
GRANT ALL ON public.reward_claims TO service_role;

ALTER TABLE public.reward_claims ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users view own reward claims" ON public.reward_claims
  FOR SELECT TO authenticated USING (auth.uid() = user_id);

CREATE POLICY "Block client writes on reward_claims" ON public.reward_claims
  AS RESTRICTIVE FOR ALL TO anon, authenticated USING (false) WITH CHECK (false);

CREATE OR REPLACE FUNCTION public.grant_reward(_kind text, _key text, _points integer, _label text)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  uid uuid := auth.uid();
  today date := (now() at time zone 'utc')::date;
  inserted boolean := false;
  new_total integer;
BEGIN
  IF uid IS NULL THEN
    RETURN jsonb_build_object('awarded', false, 'reason', 'not_authenticated');
  END IF;

  INSERT INTO public.reward_claims (user_id, claim_date, kind, claim_key, points_awarded, label)
  VALUES (uid, today, _kind, COALESCE(_key, ''), GREATEST(_points, 0), _label)
  ON CONFLICT (user_id, claim_date, kind, claim_key) DO NOTHING
  RETURNING true INTO inserted;

  IF inserted IS NOT TRUE THEN
    RETURN jsonb_build_object('awarded', false, 'reason', 'already_claimed');
  END IF;

  INSERT INTO public.user_points (user_id) VALUES (uid) ON CONFLICT DO NOTHING;

  UPDATE public.user_points
  SET points = COALESCE(points, 0) + GREATEST(_points, 0),
      level = GREATEST(1, ((COALESCE(points, 0) + GREATEST(_points, 0)) / 100) + 1),
      updated_at = now()
  WHERE user_id = uid
  RETURNING points INTO new_total;

  RETURN jsonb_build_object('awarded', true, 'points', GREATEST(_points, 0), 'total', new_total, 'label', _label);
END;
$$;

CREATE OR REPLACE FUNCTION public.claim_daily_checkin()
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  uid uuid := auth.uid();
  today date := (now() at time zone 'utc')::date;
  last_day date;
  new_streak integer := 1;
  res jsonb;
  bonus integer;
BEGIN
  IF uid IS NULL THEN
    RETURN jsonb_build_object('awarded', false, 'reason', 'not_authenticated');
  END IF;

  INSERT INTO public.user_points (user_id) VALUES (uid) ON CONFLICT DO NOTHING;

  SELECT last_active_date, COALESCE(streak_days, 0) INTO last_day, new_streak
  FROM public.user_points WHERE user_id = uid;

  IF last_day = today - 1 THEN
    new_streak := COALESCE(new_streak, 0) + 1;
  ELSIF last_day = today THEN
    new_streak := GREATEST(COALESCE(new_streak, 1), 1);
  ELSE
    new_streak := 1;
  END IF;

  bonus := LEAST(5 + (new_streak - 1) * 2, 25);

  res := public.grant_reward('checkin', '', bonus, 'daily_checkin');

  IF (res->>'awarded')::boolean THEN
    UPDATE public.user_points
    SET streak_days = new_streak, last_active_date = today, updated_at = now()
    WHERE user_id = uid;
  END IF;

  RETURN res || jsonb_build_object('streak', new_streak);
END;
$$;

CREATE OR REPLACE FUNCTION public.claim_daily_spin()
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  uid uuid := auth.uid();
  today date := (now() at time zone 'utc')::date;
  r double precision;
  idx integer;
  pts integer;
  res jsonb;
BEGIN
  IF uid IS NULL THEN
    RETURN jsonb_build_object('awarded', false, 'reason', 'not_authenticated');
  END IF;

  IF EXISTS (SELECT 1 FROM public.reward_claims WHERE user_id = uid AND claim_date = today AND kind = 'spin') THEN
    RETURN jsonb_build_object('awarded', false, 'reason', 'already_claimed');
  END IF;

  r := random();
  -- weighted prize table (index matches the client wheel order)
  IF r < 0.30 THEN idx := 0; pts := 10;
  ELSIF r < 0.58 THEN idx := 1; pts := 5;
  ELSIF r < 0.75 THEN idx := 2; pts := 20;
  ELSIF r < 0.88 THEN idx := 3; pts := 25;
  ELSIF r < 0.97 THEN idx := 4; pts := 50;
  ELSE idx := 5; pts := 100;
  END IF;

  res := public.grant_reward('spin', '', pts, 'wheel_' || idx);

  RETURN res || jsonb_build_object('prize_index', idx);
END;
$$;

CREATE OR REPLACE FUNCTION public.claim_challenge(_challenge_id text)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  pts integer;
BEGIN
  pts := CASE _challenge_id
    WHEN 'scan3' THEN 30
    WHEN 'community' THEN 50
    WHEN 'share' THEN 40
    WHEN 'learn' THEN 25
    ELSE 0 END;

  IF pts = 0 THEN
    RETURN jsonb_build_object('awarded', false, 'reason', 'unknown_challenge');
  END IF;

  RETURN public.grant_reward('challenge', _challenge_id, pts, _challenge_id);
END;
$$;

CREATE OR REPLACE FUNCTION public.claim_quiz(_quiz_id text)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF _quiz_id IS NULL OR length(_quiz_id) = 0 OR length(_quiz_id) > 40 THEN
    RETURN jsonb_build_object('awarded', false, 'reason', 'invalid');
  END IF;
  RETURN public.grant_reward('quiz', _quiz_id, 15, 'quiz');
END;
$$;
