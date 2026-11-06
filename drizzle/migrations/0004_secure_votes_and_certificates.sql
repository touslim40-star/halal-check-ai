DROP FUNCTION IF EXISTS public.increment_vote(uuid, text);

CREATE OR REPLACE FUNCTION public.recount_community_votes()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public' AS $$
DECLARE pid uuid := COALESCE(NEW.product_id, OLD.product_id);
BEGIN
  UPDATE community_products SET
    halal_votes = (SELECT count(*) FROM community_votes WHERE product_id = pid AND vote = 'halal'),
    haram_votes = (SELECT count(*) FROM community_votes WHERE product_id = pid AND vote = 'haram'),
    suspicious_votes = (SELECT count(*) FROM community_votes WHERE product_id = pid AND vote IN ('suspicious','suspect'))
  WHERE id = pid;
  IF TG_OP = 'UPDATE' AND OLD.product_id IS DISTINCT FROM NEW.product_id THEN
    UPDATE community_products SET
      halal_votes = (SELECT count(*) FROM community_votes WHERE product_id = OLD.product_id AND vote = 'halal'),
      haram_votes = (SELECT count(*) FROM community_votes WHERE product_id = OLD.product_id AND vote = 'haram'),
      suspicious_votes = (SELECT count(*) FROM community_votes WHERE product_id = OLD.product_id AND vote IN ('suspicious','suspect'))
    WHERE id = OLD.product_id;
  END IF;
  RETURN NULL;
END $$;
REVOKE EXECUTE ON FUNCTION public.recount_community_votes() FROM PUBLIC, anon, authenticated;

DROP TRIGGER IF EXISTS recount_community_votes ON public.community_votes;
CREATE TRIGGER recount_community_votes AFTER INSERT OR UPDATE OR DELETE ON public.community_votes
FOR EACH ROW EXECUTE FUNCTION public.recount_community_votes();

UPDATE public.community_products p SET
  halal_votes = (SELECT count(*) FROM community_votes v WHERE v.product_id = p.id AND vote = 'halal'),
  haram_votes = (SELECT count(*) FROM community_votes v WHERE v.product_id = p.id AND vote = 'haram'),
  suspicious_votes = (SELECT count(*) FROM community_votes v WHERE v.product_id = p.id AND vote IN ('suspicious','suspect'));

DELETE FROM public.scan_certificates c WHERE NOT EXISTS (SELECT 1 FROM public.scan_history s WHERE s.id = c.scan_id);

CREATE OR REPLACE FUNCTION public.delete_scan_certificates()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public' AS $$
BEGIN DELETE FROM scan_certificates WHERE scan_id = OLD.id; RETURN OLD; END $$;
REVOKE EXECUTE ON FUNCTION public.delete_scan_certificates() FROM PUBLIC, anon, authenticated;
DROP TRIGGER IF EXISTS delete_scan_certificates ON public.scan_history;
CREATE TRIGGER delete_scan_certificates AFTER DELETE ON public.scan_history
FOR EACH ROW EXECUTE FUNCTION public.delete_scan_certificates();

CREATE OR REPLACE FUNCTION public.verify_scan_certificate(_token text)
RETURNS TABLE(product_name text, halal_status text, overall_score integer, scanned_at timestamptz, issued_at timestamptz)
LANGUAGE sql STABLE SECURITY DEFINER SET search_path TO 'public' AS $$
  SELECT c.product_name, c.halal_status, c.overall_score, c.scanned_at, c.created_at
  FROM scan_certificates c JOIN scan_history s ON s.id = c.scan_id AND s.user_id = c.user_id
  WHERE c.token = left(_token, 64) LIMIT 1;
$$;