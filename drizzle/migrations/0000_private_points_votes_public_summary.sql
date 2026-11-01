DROP POLICY IF EXISTS "Public leaderboard" ON public.user_points;
CREATE POLICY "Users read own points" ON public.user_points FOR SELECT TO authenticated USING ((SELECT auth.uid()) = user_id);
REVOKE SELECT ON public.user_points FROM PUBLIC, anon, authenticated;
REVOKE SELECT (id, user_id, points, level, streak_days, last_active_date, total_scans, total_shares, created_at, updated_at) ON public.user_points FROM PUBLIC, anon, authenticated;
GRANT SELECT ON public.user_points TO authenticated;
GRANT ALL ON public.user_points TO service_role;

DROP POLICY IF EXISTS "Authenticated can view votes" ON public.community_votes;
CREATE POLICY "Users read own votes" ON public.community_votes FOR SELECT TO authenticated USING ((SELECT auth.uid()) = user_id);
REVOKE SELECT ON public.community_votes FROM PUBLIC, anon;
GRANT SELECT ON public.community_votes TO authenticated;
GRANT ALL ON public.community_votes TO service_role;

CREATE OR REPLACE FUNCTION public.get_public_leaderboard()
RETURNS TABLE (rank bigint, points integer, level integer)
LANGUAGE sql STABLE SECURITY DEFINER
SET search_path = public
AS $$
  SELECT row_number() OVER (ORDER BY COALESCE(p.points, 0) DESC, p.id), COALESCE(p.points, 0), COALESCE(p.level, 1)
  FROM public.user_points p
  ORDER BY COALESCE(p.points, 0) DESC, p.id
  LIMIT 10;
$$;
REVOKE ALL ON FUNCTION public.get_public_leaderboard() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.get_public_leaderboard() TO anon, authenticated, service_role;
COMMENT ON FUNCTION public.get_public_leaderboard() IS 'Bounded public rank/points/level summary only. Never expose identifiers or detailed activity records.';