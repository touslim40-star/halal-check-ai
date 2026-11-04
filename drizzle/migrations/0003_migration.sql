CREATE TABLE public.scan_certificates (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  token text NOT NULL UNIQUE DEFAULT encode(gen_random_bytes(12),'hex'),
  user_id uuid NOT NULL,
  scan_id uuid NOT NULL UNIQUE,
  product_name text NOT NULL,
  halal_status text,
  overall_score integer,
  scanned_at timestamptz NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE public.scan_certificates ENABLE ROW LEVEL SECURITY;
GRANT SELECT ON public.scan_certificates TO authenticated;
CREATE POLICY "Owners view own certificates" ON public.scan_certificates FOR SELECT TO authenticated USING (auth.uid() = user_id);

CREATE OR REPLACE FUNCTION public.issue_scan_certificate(_scan_id uuid)
RETURNS text LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE s record; t text;
BEGIN
  IF auth.uid() IS NULL THEN RAISE EXCEPTION 'not authenticated'; END IF;
  SELECT token INTO t FROM scan_certificates WHERE scan_id = _scan_id AND user_id = auth.uid();
  IF t IS NOT NULL THEN RETURN t; END IF;
  SELECT * INTO s FROM scan_history WHERE id = _scan_id AND user_id = auth.uid();
  IF NOT FOUND THEN RAISE EXCEPTION 'scan not found'; END IF;
  INSERT INTO scan_certificates(user_id, scan_id, product_name, halal_status, overall_score, scanned_at)
  VALUES (auth.uid(), s.id, s.product_name, s.halal_status, s.overall_score, coalesce(s.created_at, now()))
  RETURNING token INTO t;
  RETURN t;
END $$;
REVOKE ALL ON FUNCTION public.issue_scan_certificate(uuid) FROM public, anon;
GRANT EXECUTE ON FUNCTION public.issue_scan_certificate(uuid) TO authenticated;

CREATE OR REPLACE FUNCTION public.verify_scan_certificate(_token text)
RETURNS TABLE(product_name text, halal_status text, overall_score integer, scanned_at timestamptz, issued_at timestamptz)
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT product_name, halal_status, overall_score, scanned_at, created_at
  FROM scan_certificates WHERE token = left(_token, 64) LIMIT 1;
$$;
GRANT EXECUTE ON FUNCTION public.verify_scan_certificate(text) TO anon, authenticated;