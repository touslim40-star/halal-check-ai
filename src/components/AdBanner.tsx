import { useLanguage } from "@/contexts/LanguageContext";

interface AdBannerProps {
  slot?: string;
  className?: string;
}

const AdBanner = ({ slot = "auto", className = "" }: AdBannerProps) => {
  const { lang } = useLanguage();
  const isAr = lang === "ar";

  return (
    <div className={`rounded-2xl border border-dashed border-muted-foreground/20 bg-muted/30 p-4 text-center ${className}`}>
      <p className="text-[10px] text-muted-foreground">
        {isAr ? "مساحة إعلانية" : "Ad Space"}
      </p>
      {/* Google AdSense will be inserted here when approved */}
      {/* <ins className="adsbygoogle" style={{ display: "block" }} data-ad-client="ca-pub-XXXXX" data-ad-slot={slot} data-ad-format="auto" data-full-width-responsive="true"></ins> */}
    </div>
  );
};

export default AdBanner;
