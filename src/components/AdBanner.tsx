import { useLanguage } from "@/contexts/LanguageContext";

interface AdBannerProps {
  slot?: string;
  className?: string;
  size?: "small" | "medium" | "large";
}

const AdBanner = ({ slot = "auto", className = "", size = "medium" }: AdBannerProps) => {
  const { lang } = useLanguage();
  const isAr = lang === "ar";

  const sizeClasses = {
    small: "p-4 min-h-[60px]",
    medium: "p-6 min-h-[100px]",
    large: "p-8 min-h-[250px]",
  };

  return (
    <div className={`rounded-2xl border border-dashed border-muted-foreground/20 bg-muted/30 flex items-center justify-center ${sizeClasses[size]} ${className}`}>
      <div className="text-center">
        <p className="text-xs text-muted-foreground/60 mb-1">
          {isAr ? "مساحة إعلانية" : "Ad Space"}
        </p>
        <p className="text-[10px] text-muted-foreground/40">
          {isAr ? "إعلانك هنا — تواصل معنا" : "Your Ad Here — Contact Us"}
        </p>
      </div>
      {/* Google AdSense will be inserted here when approved */}
      {/* <ins className="adsbygoogle" style={{ display: "block" }} data-ad-client="ca-pub-XXXXX" data-ad-slot={slot} data-ad-format="auto" data-full-width-responsive="true"></ins> */}
    </div>
  );
};

export default AdBanner;
