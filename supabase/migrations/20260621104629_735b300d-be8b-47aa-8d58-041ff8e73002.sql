
-- 1. Fix profiles: remove broad public SELECT policy. Public access is via public_profiles view only.
DROP POLICY IF EXISTS "Anyone can read minimal profile via view" ON public.profiles;

-- 2. community_products: remove broad UPDATE policy (users can't directly mutate votes/status).
-- Edits should be done via SECURITY DEFINER functions (e.g. increment_vote) or admin.
DROP POLICY IF EXISTS "Users update own products safe cols" ON public.community_products;

-- 3. community_votes: add explicit DELETE policy (owner-only). RLS default-denies, this makes intent explicit.
DROP POLICY IF EXISTS "Users delete own votes" ON public.community_votes;
CREATE POLICY "Users delete own votes" ON public.community_votes
  FOR DELETE TO authenticated
  USING (auth.uid() = user_id);

-- 4. user_points: tighten INSERT policy to authenticated role only.
DROP POLICY IF EXISTS "Users insert own points" ON public.user_points;
CREATE POLICY "Users insert own points" ON public.user_points
  FOR INSERT TO authenticated
  WITH CHECK (auth.uid() = user_id);

-- Also tighten Public leaderboard to expose only non-sensitive read (it already is, but restrict role explicitly is fine to keep).
-- Keep as-is: leaderboard intentionally public.
