
REVOKE EXECUTE ON FUNCTION public.award_share_points(text, text) FROM public, anon;
GRANT EXECUTE ON FUNCTION public.award_share_points(text, text) TO authenticated;
