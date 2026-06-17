
-- 1. share_logs table
CREATE TABLE public.share_logs (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  product_name TEXT NOT NULL,
  platform TEXT NOT NULL,
  points_awarded INTEGER NOT NULL DEFAULT 10,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  UNIQUE(user_id, product_name)
);
GRANT SELECT, INSERT ON public.share_logs TO authenticated;
GRANT ALL ON public.share_logs TO service_role;
ALTER TABLE public.share_logs ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users view own shares" ON public.share_logs FOR SELECT TO authenticated USING (auth.uid() = user_id);
CREATE POLICY "Users insert own shares" ON public.share_logs FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);

-- 2. referrals table
CREATE TABLE public.referrals (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  referrer_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  referred_user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  points_awarded INTEGER NOT NULL DEFAULT 50,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  UNIQUE(referred_user_id)
);
GRANT SELECT ON public.referrals TO authenticated;
GRANT ALL ON public.referrals TO service_role;
ALTER TABLE public.referrals ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users view own referrals" ON public.referrals FOR SELECT TO authenticated
  USING (auth.uid() = referrer_id OR auth.uid() = referred_user_id);

-- 3. profiles additions
ALTER TABLE public.profiles
  ADD COLUMN IF NOT EXISTS referral_code TEXT UNIQUE,
  ADD COLUMN IF NOT EXISTS referred_by TEXT,
  ADD COLUMN IF NOT EXISTS preferred_language TEXT DEFAULT 'ar';

-- 4. referral code generator
CREATE OR REPLACE FUNCTION public.generate_referral_code()
RETURNS TEXT
LANGUAGE plpgsql
SET search_path = public
AS $$
DECLARE
  new_code TEXT;
  done BOOLEAN := false;
BEGIN
  WHILE NOT done LOOP
    new_code := upper(substr(md5(random()::text || clock_timestamp()::text), 1, 8));
    PERFORM 1 FROM public.profiles WHERE referral_code = new_code;
    IF NOT FOUND THEN done := true; END IF;
  END LOOP;
  RETURN new_code;
END;
$$;

-- 5. Backfill existing profiles
UPDATE public.profiles SET referral_code = public.generate_referral_code() WHERE referral_code IS NULL;

-- 6. Update handle_new_user to set referral code and reward referrer
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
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
      INSERT INTO public.referrals (referrer_id, referred_user_id) VALUES (referrer_user, NEW.id)
      ON CONFLICT (referred_user_id) DO NOTHING;
      UPDATE public.user_points SET points = points + 50 WHERE user_id = referrer_user;
    END IF;
  END IF;

  RETURN NEW;
END;
$$;

-- 7. Award share points RPC (atomic, server-side)
CREATE OR REPLACE FUNCTION public.award_share_points(_product_name TEXT, _platform TEXT)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  uid UUID := auth.uid();
  reward INTEGER := 10;
  inserted BOOLEAN := false;
BEGIN
  IF uid IS NULL THEN
    RETURN jsonb_build_object('awarded', false, 'reason', 'not_authenticated');
  END IF;

  INSERT INTO public.share_logs (user_id, product_name, platform, points_awarded)
  VALUES (uid, _product_name, _platform, reward)
  ON CONFLICT (user_id, product_name) DO NOTHING
  RETURNING true INTO inserted;

  IF inserted IS TRUE THEN
    UPDATE public.user_points
    SET points = points + reward, total_shares = COALESCE(total_shares, 0) + 1
    WHERE user_id = uid;
    RETURN jsonb_build_object('awarded', true, 'points', reward);
  ELSE
    RETURN jsonb_build_object('awarded', false, 'reason', 'already_shared');
  END IF;
END;
$$;
GRANT EXECUTE ON FUNCTION public.award_share_points(TEXT, TEXT) TO authenticated;
