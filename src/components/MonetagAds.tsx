import { useEffect, useRef, useState } from "react";
import { usePremium } from "@/hooks/usePremium";

export const MONETAG_SCRIPT_ID = "halalcheck-monetag";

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
      // Removing a tag cannot undo third-party timers/ads already running.
      // A fresh document clears them when consent or subscription changes.
      if (started.current && !loading) {
        document.getElementById(MONETAG_SCRIPT_ID)?.remove();
        window.location.reload();
      }
      return;
    }
    if (document.getElementById(MONETAG_SCRIPT_ID)) {
      started.current = true;
      return;
    }
    const script = document.createElement("script");
    script.id = MONETAG_SCRIPT_ID;
    script.dataset.zone = "12515037";
    script.src = "https://nap5k.com/tag.min.js";
    (document.body || document.documentElement).appendChild(script);
    started.current = true;
  }, [loading, isPremium, consent]);

  return null;
}