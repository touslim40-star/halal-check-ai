import { Share2 } from "lucide-react";
import { useLanguage } from "@/contexts/LanguageContext";
import { AnalysisResult } from "./AnalysisResults";

interface ShareResultsProps {
  result: AnalysisResult;
}

const ShareResults = ({ result }: ShareResultsProps) => {
  const { t } = useLanguage();

  const handleShare = async () => {
    const text = `${t("appName")}\n${result.product_name}: ${result.halal_status}\n${result.summary}\n\nhttps://halal-check-insight.lovable.app`;

    if (navigator.share) {
      try {
        await navigator.share({ title: t("appName"), text });
      } catch { /* user cancelled */ }
    } else {
      await navigator.clipboard.writeText(text);
    }
  };

  return (
    <button
      onClick={handleShare}
      className="w-full flex items-center justify-center gap-2 py-3 rounded-xl border-2 border-primary/20 text-primary font-medium text-sm transition-all hover:bg-primary/5 active:scale-[0.98]"
    >
      <Share2 className="w-4 h-4" />
      {t("shareResult")}
    </button>
  );
};

export default ShareResults;
