import { useEffect, useState } from "react";
import { Gift, Copy, Check, Share2 } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useLanguage } from "@/contexts/LanguageContext";
import { toast } from "sonner";

const ReferralCard = () => {
  const { lang } = useLanguage();
  const [code, setCode] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [referrals, setReferrals] = useState(0);

  useEffect(() => {
    (async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;
      const { data: profile } = await supabase
        .from("profiles")
        .select("referral_code")
        .eq("user_id", user.id)
        .maybeSingle();
      if (profile?.referral_code) setCode(profile.referral_code);
      const { count } = await supabase
        .from("referrals")
        .select("*", { count: "exact", head: true })
        .eq("referrer_id", user.id);
      setReferrals(count || 0);
    })();
  }, []);

  if (!code) return null;

  const link = `${window.location.origin}/auth?ref=${code}`;
  const messages = {
    ar: { title: "شارك HalalCheck AI", desc: "مكافآت الإحالة متوقفة مؤقتاً حتى يكتمل التحقق الآمن منها.", share: "شارك الرابط", count: "صديق انضم" },
    fr: { title: "Partager HalalCheck AI", desc: "Les récompenses de parrainage sont temporairement suspendues pendant leur sécurisation.", share: "Partager le lien", count: "amis inscrits" },
    en: { title: "Share HalalCheck AI", desc: "Referral rewards are temporarily paused while secure verification is completed.", share: "Share link", count: "friends joined" },
  }[lang] || { title: "Share HalalCheck AI", desc: "Referral rewards are temporarily paused.", share: "Share", count: "joined" };

  const copy = async () => {
    await navigator.clipboard.writeText(link);
    setCopied(true);
    toast.success(lang === "ar" ? "تم نسخ الرابط" : "Link copied");
    setTimeout(() => setCopied(false), 2000);
  };

  const share = async () => {
    const text = lang === "ar"
      ? `🛡️ جرّب HalalCheck AI لفحص المنتجات الحلال!\n${link}`
      : `🛡️ Try HalalCheck AI to verify halal products!\n${link}`;
    if (navigator.share) {
      try { await navigator.share({ title: "HalalCheck AI", text, url: link }); } catch {}
    } else {
      copy();
    }
  };

  return (
    <div className="rounded-2xl bg-gradient-to-br from-primary/15 via-emerald-500/10 to-amber-500/10 border border-primary/20 p-4 space-y-3">
      <div className="flex items-center gap-3">
        <div className="w-12 h-12 rounded-xl bg-primary/20 flex items-center justify-center">
          <Gift className="w-6 h-6 text-primary" />
        </div>
        <div className="flex-1">
          <div className="font-bold text-sm">{messages.title}</div>
          <div className="text-xs text-muted-foreground">{messages.desc}</div>
        </div>
        <div className="text-end">
          <div className="text-2xl font-black text-primary">{referrals}</div>
          <div className="text-[10px] text-muted-foreground">{messages.count}</div>
        </div>
      </div>
      <div className="flex items-center gap-2 bg-background/60 rounded-xl p-2">
        <code className="flex-1 text-xs font-mono truncate px-2">{code}</code>
        <button onClick={copy} className="p-2 rounded-lg hover:bg-muted active:scale-95 transition">
          {copied ? <Check className="w-4 h-4 text-safe" /> : <Copy className="w-4 h-4" />}
        </button>
        <button onClick={share} className="p-2 rounded-lg bg-primary text-primary-foreground active:scale-95 transition">
          <Share2 className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};

export default ReferralCard;
