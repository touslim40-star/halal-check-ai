ALTER TABLE public.scan_history ADD COLUMN IF NOT EXISTS server_verified boolean NOT NULL DEFAULT false;
COMMENT ON COLUMN public.scan_history.server_verified IS 'Set only by server analysis; legacy client-written scans are not attested.';
REVOKE INSERT, UPDATE ON public.scan_history FROM anon, authenticated;
GRANT INSERT, UPDATE ON public.scan_history TO service_role;
CREATE OR REPLACE FUNCTION public.protect_scan_attestation() RETURNS trigger LANGUAGE plpgsql SET search_path = public AS $$
BEGIN
 IF coalesce(auth.role(), '') <> 'service_role' THEN
   IF TG_OP = 'INSERT' THEN NEW.server_verified := false; ELSE NEW.server_verified := OLD.server_verified; END IF;
 END IF;
 RETURN NEW;
END $$;
CREATE TRIGGER protect_scan_attestation BEFORE INSERT OR UPDATE ON public.scan_history FOR EACH ROW EXECUTE FUNCTION public.protect_scan_attestation();
CREATE INDEX IF NOT EXISTS scan_history_trusted_user_date_idx ON public.scan_history(user_id, created_at DESC) WHERE server_verified;
CREATE OR REPLACE FUNCTION public.award_referral_if_eligible() RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE uid uuid := auth.uid(); ref_row record;
BEGIN
 IF uid IS NULL THEN RETURN jsonb_build_object('awarded',false,'reason','not_authenticated'); END IF;
 IF NOT EXISTS (SELECT 1 FROM scan_history WHERE user_id=uid AND server_verified) THEN RETURN jsonb_build_object('awarded',false,'reason','no_scan_yet'); END IF;
 SELECT * INTO ref_row FROM referrals WHERE referred_user_id=uid AND NOT rewarded FOR UPDATE;
 IF NOT FOUND THEN RETURN jsonb_build_object('awarded',false,'reason','no_pending_referral'); END IF;
 UPDATE referrals SET rewarded=true WHERE id=ref_row.id;
 UPDATE user_points SET points=coalesce(points,0)+50 WHERE user_id=ref_row.referrer_id;
 RETURN jsonb_build_object('awarded',true,'points',50,'referrer',ref_row.referrer_id);
END $$;
CREATE OR REPLACE FUNCTION public.claim_challenge(_challenge_id text) RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE uid uuid := auth.uid(); since timestamptz := date_trunc('day', now() at time zone 'utc') at time zone 'utc'; pts integer; ok boolean := false;
BEGIN
 IF uid IS NULL THEN RETURN jsonb_build_object('awarded',false,'reason','not_authenticated'); END IF;
 pts := CASE _challenge_id WHEN 'scan3' THEN 30 WHEN 'community' THEN 50 WHEN 'share' THEN 40 ELSE 0 END;
 IF pts=0 THEN RETURN jsonb_build_object('awarded',false,'reason','unknown_challenge'); END IF;
 IF _challenge_id='scan3' THEN ok := (SELECT count(*) FROM scan_history WHERE user_id=uid AND server_verified AND created_at>=since)>=3;
 ELSIF _challenge_id='community' THEN ok := EXISTS(SELECT 1 FROM community_products WHERE user_id=uid AND created_at>=since);
 ELSIF _challenge_id='share' THEN ok := EXISTS(SELECT 1 FROM share_logs WHERE user_id=uid AND created_at>=since);
 END IF;
 IF NOT ok THEN RETURN jsonb_build_object('awarded',false,'reason','not_completed'); END IF;
 RETURN public.grant_reward('challenge',_challenge_id,pts,_challenge_id);
END $$;
CREATE OR REPLACE FUNCTION public.issue_scan_certificate(_scan_id uuid) RETURNS text LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE s record; t text;
BEGIN
 IF auth.uid() IS NULL THEN RAISE EXCEPTION 'not authenticated'; END IF;
 SELECT * INTO s FROM scan_history WHERE id=_scan_id AND user_id=auth.uid() AND server_verified AND result_data->'verification'->>'status'='verified';
 IF NOT FOUND THEN RAISE EXCEPTION 'trusted scan required'; END IF;
 SELECT token INTO t FROM scan_certificates WHERE scan_id=s.id AND user_id=auth.uid();
 IF t IS NOT NULL THEN RETURN t; END IF;
 INSERT INTO scan_certificates(user_id,scan_id,product_name,halal_status,overall_score,scanned_at) VALUES(auth.uid(),s.id,s.product_name,s.halal_status,s.overall_score,coalesce(s.created_at,now())) RETURNING token INTO t;
 RETURN t;
END $$;
CREATE OR REPLACE FUNCTION public.verify_scan_certificate(_token text) RETURNS TABLE(product_name text,halal_status text,overall_score integer,scanned_at timestamptz,issued_at timestamptz) LANGUAGE sql STABLE SECURITY DEFINER SET search_path=public AS $$
 SELECT c.product_name,c.halal_status,c.overall_score,c.scanned_at,c.created_at FROM scan_certificates c JOIN scan_history s ON s.id=c.scan_id AND s.user_id=c.user_id WHERE c.token=left(_token,64) AND s.server_verified AND s.result_data->'verification'->>'status'='verified' LIMIT 1;
$$;