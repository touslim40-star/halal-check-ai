-- Harden reward RPCs and make quiz/challenge rewards server-verifiable.
REVOKE EXECUTE ON FUNCTION public.grant_reward(text, text, integer, text) FROM PUBLIC, anon, authenticated;

CREATE OR REPLACE FUNCTION public.claim_challenge(_challenge_id text)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  uid uuid := auth.uid();
  day_start timestamptz := date_trunc('day', now() AT TIME ZONE 'UTC') AT TIME ZONE 'UTC';
  completed_count integer := 0;
  reward integer := 0;
BEGIN
  IF uid IS NULL THEN
    RETURN jsonb_build_object('awarded', false, 'reason', 'not_authenticated');
  END IF;

  IF _challenge_id = 'scan3' THEN
    SELECT COUNT(*) INTO completed_count
    FROM public.scan_history
    WHERE user_id = uid
      AND server_verified IS TRUE
      AND created_at >= day_start;
    reward := 30;
    IF completed_count < 3 THEN
      RETURN jsonb_build_object('awarded', false, 'reason', 'not_completed');
    END IF;
  ELSIF _challenge_id = 'community' THEN
    SELECT COUNT(*) INTO completed_count
    FROM public.community_products
    WHERE user_id = uid
      AND created_at >= day_start;
    reward := 50;
    IF completed_count < 1 THEN
      RETURN jsonb_build_object('awarded', false, 'reason', 'not_completed');
    END IF;
  ELSE
    RETURN jsonb_build_object('awarded', false, 'reason', 'verification_required');
  END IF;

  RETURN public.grant_reward('challenge', _challenge_id, reward, _challenge_id);
END;
$$;

REVOKE EXECUTE ON FUNCTION public.claim_challenge(text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.claim_challenge(text) TO authenticated;

DROP FUNCTION IF EXISTS public.claim_quiz(text);
CREATE OR REPLACE FUNCTION public.claim_quiz(_quiz_id text, _answer integer)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  correct_answer integer;
BEGIN
  IF auth.uid() IS NULL THEN
    RETURN jsonb_build_object('awarded', false, 'reason', 'not_authenticated');
  END IF;

  correct_answer := CASE _quiz_id
    WHEN 'q1' THEN 0
    WHEN 'q2' THEN 1
    WHEN 'q3' THEN 0
    ELSE NULL
  END;

  IF correct_answer IS NULL THEN
    RETURN jsonb_build_object('awarded', false, 'reason', 'unknown_quiz');
  END IF;

  IF _answer IS DISTINCT FROM correct_answer THEN
    RETURN jsonb_build_object('awarded', false, 'reason', 'incorrect_answer');
  END IF;

  RETURN public.grant_reward('quiz', _quiz_id, 15, 'quiz');
END;
$$;

REVOKE EXECUTE ON FUNCTION public.claim_quiz(text, integer) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.claim_quiz(text, integer) TO authenticated;

REVOKE EXECUTE ON FUNCTION public.claim_daily_checkin() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.claim_daily_checkin() TO authenticated;
REVOKE EXECUTE ON FUNCTION public.claim_daily_spin() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.claim_daily_spin() TO authenticated;
