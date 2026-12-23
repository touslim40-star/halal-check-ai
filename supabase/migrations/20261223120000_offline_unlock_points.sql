ALTER TABLE public.profiles
  ADD COLUMN IF NOT EXISTS offline_unlocked boolean NOT NULL DEFAULT false;

CREATE OR REPLACE FUNCTION public.unlock_offline_with_points()
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_uid uuid := auth.uid();
  v_already boolean;
  v_remaining integer;
BEGIN
  IF v_uid IS NULL THEN
    RETURN jsonb_build_object('ok', false, 'error', 'not_authenticated');
  END IF;

  SELECT offline_unlocked INTO v_already
  FROM public.profiles
  WHERE user_id = v_uid
  FOR UPDATE;

  IF COALESCE(v_already, false) THEN
    RETURN jsonb_build_object('ok', true, 'already_unlocked', true);
  END IF;

  UPDATE public.user_points
  SET points = points - 100,
      updated_at = now()
  WHERE user_id = v_uid
    AND COALESCE(points, 0) >= 100
  RETURNING points INTO v_remaining;

  IF NOT FOUND THEN
    RETURN jsonb_build_object('ok', false, 'error', 'insufficient_points');
  END IF;

  UPDATE public.profiles
  SET offline_unlocked = true,
      updated_at = now()
  WHERE user_id = v_uid;

  RETURN jsonb_build_object('ok', true, 'points_left', v_remaining);
END;
$$;

REVOKE ALL ON FUNCTION public.unlock_offline_with_points() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.unlock_offline_with_points() TO authenticated;
