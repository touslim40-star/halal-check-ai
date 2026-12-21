import { useEffect, useRef, useState } from "react";
import { usePremium } from "@/hooks/usePremium";

export const MONETAG_ZONES = [
  // 1. إعلان الفيجنيت (Vignette) بين الصفحات
  { id: "halalcheck-monetag-vignette", zone: "12515201", src: "https://n6wxm.com/vignette.min.js" },
  // 2. الإعلان الإضافي الجديد لزيادة الظهور والأرباح
  { id: "halalcheck-ad-326380", zone: "326380", src: "https://quge5.com/88/tag.min.js" },
] as const;

export const MONETAG_SCRIPT_ID = MONETAG_ZONES[0].id;

export function canLoadMonetag(hostname: string, loading: boolean, isPremium: boolean, consent: string | null) {
  return hostname === "halal-check-insight.lovable.app" && !loading && !isPremium && consent === "accepted";
}

function readConsent() {
  try { return localStorage.getItem("halalcheck-cookies"); }
  catch { return null; }
}

export default function MonetagAds() {
  const { loading, isPremium } = usePremium();
  const [consent, setConsent] = useState(readConsent);
  const started = useRef(false);

  useEffect(() => {
    const update = () => setConsent(readConsent());
    window.addEventListener("storage", update);
    window.addEventListener("halalcheck-consent-change", update);
    return () => {
      window.removeEventListener("storage", update);
      window.removeEventListener("halalcheck-consent-change", update);
    };
  }, []);

  useEffect(() => {
    const allowed = canLoadMonetag(window.location.hostname, loading, isPremium, consent);
    if (!allowed) {
      if (started.current && !loading) {
        MONETAG_ZONES.forEach(({ id }) => document.getElementById(id)?.remove());
        window.location.reload();
      }
      return;
    }
    MONETAG_ZONES.forEach(({ id, zone, src }) => {
      if (document.getElementById(id)) {
        started.current = true;
        return;
      }
      const script = document.createElement("script");
      script.id = id;
      script.dataset.zone = zone;
      script.src = src;
      script.async = true;
      script.setAttribute("data-cfasync", "false");
      (document.body || document.documentElement).appendChild(script);
      started.current = true;
    });
  }, [loading, isPremium, consent]);

  return null;
}
