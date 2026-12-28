-- Until purchase-point provenance and refund reversal are implemented end-to-end,
-- do not allow the offline unlock flow to spend a mixed points balance. This
-- prevents refunded subscription bonus points from being converted into access.
CREATE OR REPLACE FUNCTION public.unlock_offline_with_points()
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF auth.uid() IS NULL THEN
    RETURN jsonb_build_object('ok', false, 'error', 'not_authenticated');
  END IF;

  RETURN jsonb_build_object(
    'ok', false,
    'error', 'temporarily_unavailable',
    'message', 'Offline unlock is paused until reward and refund balances can be verified.'
  );
END;
$$;

REVOKE ALL ON FUNCTION public.unlock_offline_with_points() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.unlock_offline_with_points() TO authenticated;

-- Referral bonuses require a trusted scan-history record. Client writes to that
-- table are now disabled; keep this RPC unavailable until the scan Edge Function
-- records completed analyses using service_role.
REVOKE ALL ON FUNCTION public.award_referral_if_eligible() FROM PUBLIC, anon, authenticated;
