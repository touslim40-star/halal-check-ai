import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Crown, Sparkles, Zap } from "lucide-react";
import { useLanguage } from "@/contexts/LanguageContext";
import { checkScanQuota } from "@/lib/scanQuota";

/**
 * Smart Premium upsell banner.
 * - Shows golden animated card on home.
 * - Detects when user is near/at daily scan limit and intensifies messaging.
 * - Hides for premium/vip users.
 */
export default function PremiumBanner() {
  const { lang } = useLanguage();
  const [tier, setTier] = useState<string>("free");
  const [remaining, setRemaining] = useState<number>(99);

  useEffect(() => {
    let mounted = true;
    checkScanQuota()
      .then((q) => {
        if (!mounted) return;
        setTier(q.tier);
        setRemaining(Number.isFinite(q.remaining) ? q.remaining : 99);
      })
      .catch(() => {});
    return () => {
      mounted = false;
    };
  }, []);

  if (tier === "premium" || tier === "vip") return null;

  const urgent = remaining <= 1;
  const headline =
    lang === "ar"
      ? urgent
        ? "وصلت الحد المجاني — افتح القوة الكاملة"
        : "ارتقِ إلى Premium 👑"
      : lang === "fr"
      ? urgent
        ? "Limite gratuite atteinte — débloquez tout"
        : "Passez à Premium 👑"
      : urgent
      ? "Free limit reached — unlock full power"
      : "Upgrade to Premium 👑";

  const sub =
    lang === "ar"
      ? "فحوصات غير محدودة · بدون إعلانات · AI متقدم · وضع دون إنترنت"
      : lang === "fr"
      ? "Scans illimités · Sans pub · IA avancée · Mode hors ligne"
      : "Unlimited scans · Ad-free · Advanced AI · Offline reference";

  const cta = lang === "ar" ? "ترقية الآن" : lang === "fr" ? "Mettre à niveau" : "Upgrade Now";

  return (
    <Link
      to="/pricing"
      className="group relative block w-full overflow-hidden rounded-3xl p-5 shadow-2xl active:scale-[0.98] transition-transform"
      style={{
        background:
          "linear-gradient(135deg, #B8860B 0%, #FFD700 35%, #FFB000 65%, #8B6914 100%)",
      }}
      aria-label={cta}
    >
      {/* Shimmer */}
      <div className="absolute inset-0 opacity-40 pointer-events-none">
        <div className="absolute -inset-x-20 -top-10 h-40 rotate-12 bg-gradient-to-r from-transparent via-white/50 to-transparent animate-[shimmer_3s_ease-in-out_infinite]" />
      </div>

      <div className="relative flex items-center gap-4 text-[#1a1208]">
        <div className="relative">
          <div className="w-14 h-14 rounded-2xl bg-white/30 backdrop-blur flex items-center justify-center shadow-inner">
            <Crown className="w-7 h-7 drop-shadow-md" />
          </div>
          <Sparkles className="w-4 h-4 absolute -top-1 -right-1 animate-pulse" />
        </div>

        <div className="flex-1 text-start min-w-0">
          <div className="font-extrabold text-base leading-tight truncate">{headline}</div>
          <div className="text-xs opacity-80 mt-0.5 line-clamp-2">{sub}</div>
        </div>

        <div className="flex items-center gap-1.5 bg-black text-yellow-300 font-bold text-sm px-3.5 py-2 rounded-full shadow-lg group-active:scale-95 transition whitespace-nowrap">
          <Zap className="w-3.5 h-3.5" />
          {cta}
        </div>
      </div>

      {urgent && (
        <div className="relative mt-3 text-[11px] font-semibold text-[#1a1208] bg-white/40 rounded-full px-3 py-1 inline-block">
          {lang === "ar"
            ? `متبقي ${remaining} فحص فقط اليوم`
            : lang === "fr"
            ? `Plus que ${remaining} scan(s) aujourd'hui`
            : `Only ${remaining} scan(s) left today`}
        </div>
      )}
    </Link>
  );
}
