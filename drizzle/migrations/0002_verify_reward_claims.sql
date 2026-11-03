CREATE OR REPLACE FUNCTION public.claim_challenge(_challenge_id text)
RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public' AS $$
DECLARE uid uuid := auth.uid(); since timestamptz := date_trunc('day', now() at time zone 'utc') at time zone 'utc'; pts integer; ok boolean := false;
BEGIN
  IF uid IS NULL THEN RETURN jsonb_build_object('awarded', false, 'reason', 'not_authenticated'); END IF;
  pts := CASE _challenge_id WHEN 'scan3' THEN 30 WHEN 'community' THEN 50 WHEN 'share' THEN 40 ELSE 0 END;
  IF pts = 0 THEN RETURN jsonb_build_object('awarded', false, 'reason', 'unknown_challenge'); END IF;
  IF _challenge_id = 'scan3' THEN ok := (SELECT count(*) FROM scan_history WHERE user_id = uid AND created_at >= since) >= 3;
  ELSIF _challenge_id = 'community' THEN ok := EXISTS (SELECT 1 FROM community_products WHERE user_id = uid AND created_at >= since);
  ELSIF _challenge_id = 'share' THEN ok := EXISTS (SELECT 1 FROM share_logs WHERE user_id = uid AND created_at >= since);
  END IF;
  IF NOT ok THEN RETURN jsonb_build_object('awarded', false, 'reason', 'not_completed'); END IF;
  RETURN public.grant_reward('challenge', _challenge_id, pts, _challenge_id);
END; $$;

DROP FUNCTION IF EXISTS public.claim_quiz(text);
CREATE FUNCTION public.claim_quiz(_quiz_id text, _answer integer)
RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public' AS $$
DECLARE correct integer;
BEGIN
  correct := CASE _quiz_id WHEN 'q1' THEN 0 WHEN 'q2' THEN 1 WHEN 'q3' THEN 0 ELSE NULL END;
  IF correct IS NULL THEN RETURN jsonb_build_object('awarded', false, 'reason', 'invalid'); END IF;
  IF _answer IS DISTINCT FROM correct THEN RETURN jsonb_build_object('awarded', false, 'reason', 'wrong_answer'); END IF;
  RETURN public.grant_reward('quiz', _quiz_id, 15, 'quiz');
END; $$;
REVOKE ALL ON FUNCTION public.claim_quiz(text, integer) FROM anon, public;
GRANT EXECUTE ON FUNCTION public.claim_quiz(text, integer) TO authenticated;

CREATE OR REPLACE FUNCTION public.award_share_points(_product_name text, _platform text)
RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public' AS $$
DECLARE uid uuid := auth.uid(); reward integer := 10; inserted boolean := false;
  since timestamptz := date_trunc('day', now() at time zone 'utc') at time zone 'utc';
BEGIN
  IF uid IS NULL THEN RETURN jsonb_build_object('awarded', false, 'reason', 'not_authenticated'); END IF;
  IF _platform NOT IN ('whatsapp','facebook','twitter','x','telegram','instagram','tiktok','copy','native','other')
     AND length(coalesce(_platform,'')) NOT BETWEEN 1 AND 20 THEN
    RETURN jsonb_build_object('awarded', false, 'reason', 'invalid');
  END IF;
  -- Only products the user actually scanned can earn share points.
  IF NOT EXISTS (SELECT 1 FROM scan_history WHERE user_id = uid AND product_name = _product_name) THEN
    RETURN jsonb_build_object('awarded', false, 'reason', 'not_scanned');
  END IF;
  -- Daily cap on rewarded shares.
  IF (SELECT count(*) FROM share_logs WHERE user_id = uid AND created_at >= since AND points_awarded > 0) >= 3 THEN
    RETURN jsonb_build_object('awarded', false, 'reason', 'daily_limit');
  END IF;
  INSERT INTO share_logs (user_id, product_name, platform, points_awarded)
  VALUES (uid, _product_name, left(_platform, 20), reward)
  ON CONFLICT (user_id, product_name) DO NOTHING RETURNING true INTO inserted;
  IF inserted IS TRUE THEN
    UPDATE user_points SET points = points + reward, total_shares = COALESCE(total_shares,0) + 1 WHERE user_id = uid;
    RETURN jsonb_build_object('awarded', true, 'points', reward);
  END IF;
  RETURN jsonb_build_object('awarded', false, 'reason', 'already_shared');
END; $$;

DROP POLICY IF EXISTS "Users insert own shares" ON public.share_logs;