-- Security hardening pass for the Lovable audit.
-- All privileged counters, entitlements and reward writes must be server-owned.

-- 1) Stop clients from changing authoritative points, limits, scan records or achievements.
REVOKE INSERT, UPDATE, DELETE ON TABLE public.user_points FROM anon, authenticated;
GRANT SELECT ON TABLE public.user_points TO authenticated;

REVOKE ALL ON TABLE public.scan_limits FROM anon, authenticated;
GRANT SELECT ON TABLE public.scan_limits TO authenticated;
GRANT ALL ON TABLE public.scan_limits TO service_role;

REVOKE INSERT, UPDATE, DELETE ON TABLE public.scan_history FROM anon, authenticated;
GRANT SELECT ON TABLE public.scan_history TO authenticated;
GRANT ALL ON TABLE public.scan_history TO service_role;

REVOKE INSERT, UPDATE, DELETE ON TABLE public.user_achievements FROM anon, authenticated;
GRANT SELECT ON TABLE public.user_achievements TO authenticated;
GRANT ALL ON TABLE public.user_achievements TO service_role;

-- 2) Protect subscription and offline entitlement columns. The browser may edit
-- profile presentation fields only; service_role Edge Functions own entitlements.
REVOKE UPDATE ON TABLE public.profiles FROM anon, authenticated;
GRANT UPDATE (display_name, avatar_url, country, preferred_language)
  ON TABLE public.profiles TO authenticated;
GRANT SELECT ON TABLE public.profiles TO authenticated;
GRANT ALL ON TABLE public.profiles TO service_role;

-- 3) A client must not mint points by calling a "share" RPC with arbitrary text.
REVOKE ALL ON FUNCTION public.award_share_points(text, text) FROM PUBLIC, anon, authenticated;

-- 4) Disable unverifiable client-claimed activities. Re-enable only after the
-- corresponding activity is verified and recorded by a trusted server function.
CREATE OR REPLACE FUNCTION public.claim_challenge(_challenge_id text)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  RETURN jsonb_build_object('awarded', false, 'reason', 'server_verification_required');
END;
$$;

CREATE OR REPLACE FUNCTION public.claim_quiz(_quiz_id text)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  RETURN jsonb_build_object('awarded', false, 'reason', 'server_verification_required');
END;
$$;
REVOKE ALL ON FUNCTION public.claim_challenge(text) FROM PUBLIC, anon;
REVOKE ALL ON FUNCTION public.claim_quiz(text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.claim_challenge(text) TO authenticated;
GRANT EXECUTE ON FUNCTION public.claim_quiz(text) TO authenticated;

-- 5) Prevent self-referrals at the data layer, including attempts to insert
-- referral rows directly. The referrer and referred user must differ.
ALTER TABLE public.referrals
  DROP CONSTRAINT IF EXISTS referrals_no_self_referral;
ALTER TABLE public.referrals
  ADD CONSTRAINT referrals_no_self_referral
  CHECK (referrer_id <> referred_user_id);

-- 6) Avatars are private; authenticated reads remain scoped to the owner's folder.
UPDATE storage.buckets SET public = false WHERE id = 'avatars';

DROP POLICY IF EXISTS "Users can view their own avatar" ON storage.objects;
CREATE POLICY "Users can view their own avatar"
ON storage.objects FOR SELECT TO authenticated
USING (bucket_id = 'avatars' AND (storage.foldername(name))[1] = auth.uid()::text);

-- 7) Make sure public/anon callers cannot invoke the offline-purchase RPC.
REVOKE ALL ON FUNCTION public.unlock_offline_with_points() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.unlock_offline_with_points() TO authenticated;
