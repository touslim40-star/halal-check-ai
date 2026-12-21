CREATE OR REPLACE FUNCTION public.initialize_community_product_ratings()
RETURNS trigger LANGUAGE plpgsql SET search_path = public AS $$
BEGIN
  NEW.halal_votes := 0;
  NEW.haram_votes := 0;
  NEW.suspicious_votes := 0;
  NEW.status := 'pending';
  RETURN NEW;
END;
$$;
CREATE TRIGGER initialize_community_product_ratings
BEFORE INSERT ON public.community_products
FOR EACH ROW EXECUTE FUNCTION public.initialize_community_product_ratings();

DO $$
DECLARE actor uuid; product uuid; stored public.community_products; passed boolean := false;
BEGIN
  SELECT user_id INTO actor FROM public.profiles LIMIT 1;
  IF actor IS NULL THEN RAISE EXCEPTION 'Security regression test requires an existing profile'; END IF;
  BEGIN
    INSERT INTO public.community_products(user_id, product_name, halal_votes, haram_votes, suspicious_votes, status)
    VALUES(actor, '__security_regression_only__', 999999, 888888, 777777, 'halal')
    RETURNING * INTO stored;
    product := stored.id;
    IF stored.halal_votes <> 0 OR stored.haram_votes <> 0 OR stored.suspicious_votes <> 0 OR stored.status <> 'pending' THEN
      RAISE EXCEPTION 'Forged product ratings were accepted';
    END IF;
    INSERT INTO public.community_votes(user_id, product_id, vote) VALUES(actor, product, 'halal');
    SELECT * INTO stored FROM public.community_products WHERE id=product;
    IF stored.halal_votes <> 1 OR stored.haram_votes <> 0 OR stored.suspicious_votes <> 0 THEN
      RAISE EXCEPTION 'Real votes did not update product totals';
    END IF;
    UPDATE public.community_votes SET vote='haram' WHERE user_id=actor AND product_id=product;
    SELECT * INTO stored FROM public.community_products WHERE id=product;
    IF stored.halal_votes <> 0 OR stored.haram_votes <> 1 OR stored.suspicious_votes <> 0 THEN
      RAISE EXCEPTION 'Changing a real vote corrupted product totals';
    END IF;
    RAISE EXCEPTION USING ERRCODE='ZX001', MESSAGE='Rollback successful regression fixtures';
  EXCEPTION WHEN SQLSTATE 'ZX001' THEN passed := true;
  END;
  IF NOT passed THEN RAISE EXCEPTION 'Security regression did not complete'; END IF;
END;
$$;