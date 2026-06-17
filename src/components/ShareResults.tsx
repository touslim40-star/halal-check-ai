import { Share2, MessageCircle, Facebook, Twitter, Copy, Check, Sparkles } from "lucide-react";
import { useLanguage } from "@/contexts/LanguageContext";
import { AnalysisResult } from "./AnalysisResults";
import { useState, useCallback } from "react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

interface ShareResultsProps {
  result: AnalysisResult;
}

const ShareResults = ({ result }: ShareResultsProps) => {
  const { t, lang } = useLanguage();
  const [copied, setCopied] = useState(false);

  const appUrl = "https://halal-check-insight.lovable.app";

  const getShareText = useCallback(() => {
    const statusEmoji = result.halal_status.includes("حلال") ? "✅" : result.halal_status.includes("حرام") ? "❌" : "⚠️";
    const lines = [
      `${statusEmoji} ${result.product_name}: ${result.halal_status}`,
      "",
      result.summary,
      "",
      `📊 ${t("confidence")}: ${result.overall_score}/100`,
    ];
    if (result.harmful_ingredients.length > 0) {
      lines.push("", `🔴 ${t("harmfulTitle")}:`);
      result.harmful_ingredients.slice(0, 3).forEach(i => lines.push(`  • ${i.name}${i.reason ? ` - ${i.reason}` : ""}`));
    }
    if (result.suspicious_ingredients.length > 0) {
      lines.push("", `🟠 ${t("suspiciousTitle")}:`);
      result.suspicious_ingredients.slice(0, 3).forEach(i => lines.push(`  • ${i.name}`));
    }
    lines.push("", `🔍 ${lang === "ar" ? "افحص منتجك أنت أيضاً" : lang === "fr" ? "Vérifiez votre produit aussi" : "Check your product too"}:`, appUrl);
    lines.push("", `— HalalCheck AI 🛡️`);
    return lines.join("\n");
  }, [result, t, lang]);

  const awardPoints = useCallback(async (platform: string) => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;
      const { data } = await supabase.rpc("award_share_points", {
        _product_name: result.product_name,
        _platform: platform,
      });
      const res = data as any;
      if (res && res.awarded) {
        toast.success(
          lang === "ar" ? `🎉 +${res.points} نقاط مكافأة!` :
          lang === "fr" ? `🎉 +${res.points} points gagnés !` :
          `🎉 +${res.points} points earned!`
        );
      }
    } catch (e) { console.error(e); }
  }, [result.product_name, lang]);

  const shareWhatsApp = () => {
    window.open(`https://wa.me/?text=${encodeURIComponent(getShareText())}`, "_blank");
    awardPoints("whatsapp");
  };

  const shareFacebook = () => {
    window.open(`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(appUrl)}&quote=${encodeURIComponent(getShareText())}`, "_blank");
    awardPoints("facebook");
  };

  const shareTwitter = () => {
    const text = `${result.product_name}: ${result.halal_status} | ${result.summary.slice(0, 100)}... 🔍 ${appUrl}`;
    window.open(`https://twitter.com/intent/tweet?text=${encodeURIComponent(text)}`, "_blank");
    awardPoints("twitter");
  };

  const shareNative = async () => {
    if (navigator.share) {
      try {
        await navigator.share({ title: "HalalCheck AI", text: getShareText(), url: appUrl });
        awardPoints("native");
      } catch { /* cancelled */ }
    }
  };

  const copyResult = async () => {
    await navigator.clipboard.writeText(getShareText());
    setCopied(true);
    awardPoints("copy");
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="space-y-2">
      <p className="text-xs font-medium text-muted-foreground text-center">
        {lang === "ar" ? "شارك النتيجة مع أصدقائك" : lang === "fr" ? "Partagez le résultat" : "Share the result"}
      </p>
      <div className="flex items-center justify-center gap-2">
        {/* WhatsApp */}
        <button
          onClick={shareWhatsApp}
          className="w-10 h-10 rounded-full bg-[#25D366]/10 text-[#25D366] flex items-center justify-center hover:bg-[#25D366]/20 transition-all active:scale-95"
          title="WhatsApp"
        >
          <MessageCircle className="w-5 h-5" />
        </button>
        {/* Facebook */}
        <button
          onClick={shareFacebook}
          className="w-10 h-10 rounded-full bg-[#1877F2]/10 text-[#1877F2] flex items-center justify-center hover:bg-[#1877F2]/20 transition-all active:scale-95"
          title="Facebook"
        >
          <Facebook className="w-5 h-5" />
        </button>
        {/* Twitter/X */}
        <button
          onClick={shareTwitter}
          className="w-10 h-10 rounded-full bg-foreground/10 text-foreground flex items-center justify-center hover:bg-foreground/20 transition-all active:scale-95"
          title="X / Twitter"
        >
          <Twitter className="w-5 h-5" />
        </button>
        {/* Native Share */}
        {typeof navigator !== "undefined" && "share" in navigator && (
          <button
            onClick={shareNative}
            className="w-10 h-10 rounded-full bg-primary/10 text-primary flex items-center justify-center hover:bg-primary/20 transition-all active:scale-95"
            title={t("shareResult")}
          >
            <Share2 className="w-5 h-5" />
          </button>
        )}
        {/* Copy */}
        <button
          onClick={copyResult}
          className={`w-10 h-10 rounded-full flex items-center justify-center transition-all active:scale-95 ${copied ? "bg-safe/10 text-safe" : "bg-muted text-muted-foreground hover:bg-muted/80"}`}
          title="Copy"
        >
          {copied ? <Check className="w-5 h-5" /> : <Copy className="w-5 h-5" />}
        </button>
      </div>
      {/* Watermark */}
      <p className="text-[9px] text-center text-muted-foreground/50">
        HalalCheck AI — halal-check-insight.lovable.app
      </p>
    </div>
  );
};

export default ShareResults;
