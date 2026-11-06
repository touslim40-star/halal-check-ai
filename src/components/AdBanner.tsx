import { useEffect, useRef } from "react";
import { useLanguage } from "@/contexts/LanguageContext";
import { usePremium } from "@/hooks/usePremium";

interface AdBannerProps {
  slot?: string;
  className?: string;
  size?: "small" | "medium" | "large";
}

declare global {
  interface Window {
    adsbygoogle: any[];
  }
}

const AdBanner = ({ slot = "auto", className = "", size = "medium" }: AdBannerProps) => {
  const { lang } = useLanguage();
  const { isPremium } = usePremium();
  const isAr = lang === "ar";
  const adRef = useRef<HTMLDivElement>(null);
  const pushed = useRef(false);

  const sizeStyles: Record<string, { minHeight: string }> = {
    small: { minHeight: "60px" },
    medium: { minHeight: "100px" },
    large: { minHeight: "250px" },
  };

  useEffect(() => {
    if (isPremium || pushed.current) return;
    try {
      (window.adsbygoogle = window.adsbygoogle || []).push({});
      pushed.current = true;
    } catch {
      // AdSense not loaded yet
    }
  }, [isPremium]);

  // Premium gate: no ads for premium/vip subscribers (after all hooks)
  if (isPremium) return null;

  return (
    <div ref={adRef} className={`flex items-center justify-center ${className}`} style={sizeStyles[size]}>
      <ins
        className="adsbygoogle"
        style={{ display: "block", width: "100%" }}
        data-ad-client="ca-pub-9605556702873360"
        data-ad-slot={slot}
        data-ad-format="auto"
        data-full-width-responsive="true"
      />
    </div>
  );
};

export default AdBanner;
