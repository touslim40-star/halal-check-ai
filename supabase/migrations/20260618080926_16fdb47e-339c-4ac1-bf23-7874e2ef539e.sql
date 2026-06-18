-- Add rewarded flag so referrer points are only granted after the referred user completes a real scan
ALTER TABLE public.referrals ADD COLUMN IF NOT EXISTS rewarded BOOLEAN NOT NULL DEFAULT false;

-- Update handle_new_user: create the referral row WITHOUT awarding points immediately
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $function$
DECLARE
  ref_code TEXT;
  referrer_user UUID;
BEGIN
  ref_code := NEW.raw_user_meta_data->>'referred_by';

  INSERT INTO public.profiles (user_id, display_name, referral_code, referred_by, preferred_language)
  VALUES (
    NEW.id,
    COALESCE(NEW.raw_user_meta_data->>'display_name', split_part(NEW.email, '@', 1)),
    public.generate_referral_code(),
    ref_code,
    COALESCE(NEW.raw_user_meta_data->>'preferred_language', 'ar')
  );

  INSERT INTO public.user_points (user_id) VALUES (NEW.id);

  IF ref_code IS NOT NULL THEN
    SELECT user_id INTO referrer_user FROM public.profiles WHERE referral_code = ref_code LIMIT 1;
    IF referrer_user IS NOT NULL AND referrer_user <> NEW.id THEN
      -- Record referral but DO NOT award points yet
      INSERT INTO public.referrals (referrer_id, referred_user_id, rewarded)
      VALUES (referrer_user, NEW.id, false)
      ON CONFLICT (referred_user_id) DO NOTHING;
    END IF;
  END IF;

  RETURN NEW;
END;
$function$;

REVOKE EXECUTE ON FUNCTION public.handle_new_user() FROM PUBLIC, anon;

-- New RPC: award referral bonus only when the referred user has actually scanned
CREATE OR REPLACE FUNCTION public.award_referral_if_eligible()
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
DECLARE
  uid UUID := auth.uid();
  ref_row RECORD;
  scan_count INTEGER;
BEGIN
  IF uid IS NULL THEN
    RETURN jsonb_build_object('awarded', false, 'reason', 'not_authenticated');
  END IF;

  SELECT * INTO ref_row FROM public.referrals WHERE referred_user_id = uid AND rewarded = false LIMIT 1;
  IF ref_row IS NULL THEN
    RETURN jsonb_build_object('awarded', false, 'reason', 'no_pending_referral');
  END IF;

  SELECT COUNT(*) INTO scan_count FROM public.scan_history WHERE user_id = uid;
  IF scan_count < 1 THEN
    RETURN jsonb_build_object('awarded', false, 'reason', 'no_scan_yet');
  END IF;

  UPDATE public.referrals SET rewarded = true WHERE id = ref_row.id;
  UPDATE public.user_points SET points = points + 50 WHERE user_id = ref_row.referrer_id;

  RETURN jsonb_build_object('awarded', true, 'points', 50, 'referrer', ref_row.referrer_id);
END;
$$;

GRANT EXECUTE ON FUNCTION public.award_referral_if_eligible() TO authenticated;
REVOKE EXECUTE ON FUNCTION public.award_referral_if_eligible() FROM PUBLIC, anon;