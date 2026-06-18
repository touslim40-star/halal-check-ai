
-- 1) community_products: restrict updates to non-vote, non-status columns
DROP POLICY IF EXISTS "Users update own products" ON public.community_products;
CREATE POLICY "Users update own products safe cols"
  ON public.community_products FOR UPDATE
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);
REVOKE UPDATE ON public.community_products FROM anon, authenticated, public;
GRANT UPDATE (product_name, brand, image_url, barcode) ON public.community_products TO authenticated;

-- Server-side vote increment helper
CREATE OR REPLACE FUNCTION public.increment_vote(_product_id uuid, _vote_col text)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF _vote_col NOT IN ('halal_votes','haram_votes','suspicious_votes') THEN
    RAISE EXCEPTION 'Invalid vote column';
  END IF;
  EXECUTE format('UPDATE public.community_products SET %I = COALESCE(%I,0) + 1 WHERE id = $1', _vote_col, _vote_col) USING _product_id;
END;
$$;
REVOKE EXECUTE ON FUNCTION public.increment_vote(uuid, text) FROM public, anon;
GRANT EXECUTE ON FUNCTION public.increment_vote(uuid, text) TO authenticated;

-- 2) community_votes: restrict SELECT to authenticated
DROP POLICY IF EXISTS "Anyone can view votes" ON public.community_votes;
CREATE POLICY "Authenticated can view votes"
  ON public.community_votes FOR SELECT TO authenticated
  USING (true);

-- 3) profiles: remove blanket public SELECT; allow public to read only safe columns
DROP POLICY IF EXISTS "Public profiles viewable" ON public.profiles;
-- Public can still see minimal info via column grants + a permissive policy on non-sensitive view
CREATE OR REPLACE VIEW public.public_profiles
WITH (security_invoker = true) AS
SELECT user_id, display_name, avatar_url, country, created_at
FROM public.profiles;
GRANT SELECT ON public.public_profiles TO anon, authenticated;
-- Allow row visibility via a permissive SELECT policy that the view inherits
CREATE POLICY "Anyone can read minimal profile via view"
  ON public.profiles FOR SELECT
  USING (true);
-- Column-level: prevent anon/authenticated (other than owner) from reading sensitive columns
REVOKE SELECT ON public.profiles FROM anon, authenticated, public;
GRANT SELECT (id, user_id, display_name, avatar_url, country, created_at, updated_at, subscription_tier) ON public.profiles TO anon, authenticated;
GRANT SELECT (referral_code, referred_by, preferred_language) ON public.profiles TO authenticated;
GRANT INSERT, UPDATE, DELETE ON public.profiles TO authenticated;
GRANT ALL ON public.profiles TO service_role;

-- 4) user_achievements: remove user self-insert; only server-side may award
DROP POLICY IF EXISTS "Users insert own achievements" ON public.user_achievements;

-- 5) user_points: remove user self-update of points/level/streak
DROP POLICY IF EXISTS "Users update own points" ON public.user_points;
-- Public leaderboard policy already exists; keep it but restrict columns publicly exposed
REVOKE SELECT ON public.user_points FROM anon, authenticated, public;
GRANT SELECT (user_id, points, level, total_scans, total_shares, streak_days) ON public.user_points TO anon, authenticated;
GRANT INSERT ON public.user_points TO authenticated;
GRANT ALL ON public.user_points TO service_role;

-- 6) SECURITY DEFINER linter: revoke EXECUTE from anon/authenticated on internal functions
REVOKE EXECUTE ON FUNCTION public.update_updated_at_column() FROM public, anon, authenticated;
REVOKE EXECUTE ON FUNCTION public.handle_new_user() FROM public, anon, authenticated;
REVOKE EXECUTE ON FUNCTION public.generate_referral_code() FROM public, anon, authenticated;
