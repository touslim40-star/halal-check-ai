
REVOKE ALL ON FUNCTION public.grant_reward(text, text, integer, text) FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.claim_daily_checkin() FROM PUBLIC, anon;
REVOKE ALL ON FUNCTION public.claim_daily_spin() FROM PUBLIC, anon;
REVOKE ALL ON FUNCTION public.claim_challenge(text) FROM PUBLIC, anon;
REVOKE ALL ON FUNCTION public.claim_quiz(text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.claim_daily_checkin() TO authenticated;
GRANT EXECUTE ON FUNCTION public.claim_daily_spin() TO authenticated;
GRANT EXECUTE ON FUNCTION public.claim_challenge(text) TO authenticated;
GRANT EXECUTE ON FUNCTION public.claim_quiz(text) TO authenticated;
