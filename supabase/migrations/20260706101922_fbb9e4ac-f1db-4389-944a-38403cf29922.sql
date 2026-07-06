
-- Lock down community_products: block ALL direct client updates.
-- Vote counts and status must only mutate via the increment_vote SECURITY DEFINER RPC.
CREATE POLICY "Block direct client updates on community_products"
  ON public.community_products
  AS RESTRICTIVE
  FOR UPDATE
  TO authenticated, anon
  USING (false)
  WITH CHECK (false);

-- Remove redundant owner-only SELECT policy on user_points.
-- The "Public leaderboard" policy already grants full public read access,
-- so this policy adds no protection.
DROP POLICY IF EXISTS "Users view own points" ON public.user_points;
