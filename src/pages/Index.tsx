import { useState, useCallback } from "react";
import { Link } from "react-router-dom";
import AppHeader from "@/components/AppHeader";
import HeroSection from "@/components/HeroSection";
import ImageUpload from "@/components/ImageUpload";
import ProductSearch from "@/components/ProductSearch";
import AnalyzingState from "@/components/AnalyzingState";
import AnalysisResults, { AnalysisResult } from "@/components/AnalysisResults";
import ScanScreen from "@/components/ScanScreen";
import TrustSignals from "@/components/TrustSignals";
import HowItWorks from "@/components/HowItWorks";
import Testimonials from "@/components/Testimonials";
import InstallPrompt from "@/components/InstallPrompt";
import AdBanner from "@/components/AdBanner";
import IngredientTextInput from "@/components/IngredientTextInput";
import ReferralCard from "@/components/ReferralCard";
import PremiumBanner from "@/components/PremiumBanner";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { useLanguage } from "@/contexts/LanguageContext";
import { Helmet } from "react-helmet-async";
import { ScanLine } from "lucide-react";

type AppState = "idle" | "analyzing" | "results" | "scan-barcode" | "scan-photo";


const Index = () => {
  const { t, lang } = useLanguage();
  const [appState, setAppState] = useState<AppState>("idle");
  const [imagePreview, setImagePreview] = useState<string>("");
  const [result, setResult] = useState<AnalysisResult | null>(null);

  const logScanAndReward = useCallback(async (analysis: AnalysisResult) => {
    try {
      const { data: userData } = await supabase.auth.getUser();
      const uid = userData.user?.id;
      if (!uid) return;
      await supabase.from("scan_history").insert({
        user_id: uid,
        product_name: analysis.product_name,
        halal_status: analysis.halal_status,
        overall_score: analysis.overall_score,
        summary: analysis.summary,
      } as any);
      // Award referral to the inviter once the invited user completes their first scan.
      await supabase.rpc("award_referral_if_eligible");
    } catch (e) {
      console.warn("scan log/reward skipped", e);
    }
  }, []);


  const analyzeImage = useCallback(async (imageBase64: string) => {
    setAppState("analyzing");

    try {
      const { data, error } = await supabase.functions.invoke("analyze-product", {
        body: { image_base64: imageBase64 },
      });

      if (error) throw error;
      if (data?.error) throw new Error(data.error);

      const analysis: AnalysisResult = {
        product_name: data.product_name || "منتج غير معروف",
        overall_score: data.overall_score ?? 0,
        halal_status: data.halal_status || "مشبوه",
        confidence: data.confidence,
        summary: data.summary || "",
        safe_ingredients: data.safe_ingredients || [],
        harmful_ingredients: data.harmful_ingredients || [],
        suspicious_ingredients: data.suspicious_ingredients || [],
        marketing_notes: data.marketing_notes || [],
        alternatives: data.alternatives || [],
        health_warnings: data.health_warnings || [],
      };

      setResult(analysis);
      setAppState("results");

      if (analysis.harmful_ingredients.length > 0 && navigator.vibrate) {
        navigator.vibrate([100, 50, 100]);
      }

      toast.success(t("analysisComplete"));
      logScanAndReward(analysis);
    } catch (err: any) {
      console.error("Analysis error:", err);
      toast.error(t("errorAnalysis"));
      setAppState("idle");
    }
  }, [t, logScanAndReward]);

  const analyzeText = useCallback(async (ingredients_text: string, product_name: string) => {
    setImagePreview("");
    setAppState("analyzing");
    try {
      const { data, error } = await supabase.functions.invoke("analyze-product", {
        body: { ingredients_text, product_name },
      });
      if (error) throw error;
      if (data?.error) throw new Error(data.error);
      const analysis: AnalysisResult = {
        product_name: data.product_name || product_name || "منتج",
        overall_score: data.overall_score ?? 0,
        halal_status: data.halal_status || "مشبوه",
        confidence: data.confidence,
        summary: data.summary || "",
        safe_ingredients: data.safe_ingredients || [],
        harmful_ingredients: data.harmful_ingredients || [],
        suspicious_ingredients: data.suspicious_ingredients || [],
        marketing_notes: data.marketing_notes || [],
        alternatives: data.alternatives || [],
        health_warnings: data.health_warnings || [],
      };
      setResult(analysis);
      setAppState("results");
      if (analysis.harmful_ingredients.length > 0 && navigator.vibrate) navigator.vibrate([100, 50, 100]);
      toast.success(t("analysisComplete"));
      logScanAndReward(analysis);
    } catch (err: any) {
      console.error("Text analysis error:", err);
      toast.error(t("errorAnalysis"));
      setAppState("idle");
    }
  }, [t, logScanAndReward]);

  const handleImageSelected = useCallback(async (_file: File, preview: string) => {
    setImagePreview(preview);
    await analyzeImage(preview);
  }, [analyzeImage]);

  const handleBarcodeScan = useCallback((barcode: string) => {
    setAppState("idle");
    toast.info(`Barcode: ${barcode}`);
  }, []);


  const handleReset = useCallback(() => {
    setAppState("idle");
    setImagePreview("");
    setResult(null);
  }, []);

  const handleSearchResult = useCallback((product: any) => {
    if (product.analysis_cache) {
      setResult(product.analysis_cache as AnalysisResult);
      setImagePreview(product.image_url || "");
      setAppState("results");
    } else {
      toast.info(t("errorAnalysis"));
    }
  }, [t]);

  const seoTitle = lang === "ar" ? "HalalCheck AI - فحص المنتجات الحلال بالذكاء الاصطناعي" :
                   lang === "fr" ? "HalalCheck AI - Vérification halal par IA" :
                   "HalalCheck AI - AI Halal Product Scanner";
  const seoDesc = lang === "ar" ? "افحص أي منتج غذائي أو تجميلي في ثوانٍ. تحليل ذكي للمكونات بالذكاء الاصطناعي لمعرفة الحلال من الحرام." :
                  lang === "fr" ? "Vérifiez tout produit alimentaire ou cosmétique en secondes. Analyse IA des ingrédients pour connaître le statut halal." :
                  "Check any food or cosmetic product in seconds. AI-powered ingredient analysis for halal verification.";

  return (
    <div className="min-h-screen bg-background transition-colors">
      <Helmet>
        <title>{seoTitle}</title>
        <meta name="description" content={seoDesc} />
        <meta property="og:title" content={seoTitle} />
        <meta property="og:description" content={seoDesc} />
        <meta property="og:type" content="website" />
        <meta property="og:url" content="https://halal-check-insight.lovable.app" />
        <link rel="canonical" href="https://halal-check-insight.lovable.app" />
      </Helmet>
      <AppHeader />
      <main className="container max-w-lg pb-24 pt-6 px-4">
        {appState === "idle" && (
          <div className="space-y-6">
            <HeroSection />
            <PremiumBanner />


            {/* Big primary CTA — opens full-screen scanner (Google Lens style) */}
            <button
              onClick={() => setAppState("scan-barcode")}
              className="group relative w-full overflow-hidden rounded-3xl bg-gradient-to-br from-primary to-emerald-600 text-primary-foreground p-6 shadow-xl active:scale-[0.98] transition"
            >
              <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(255,255,255,0.25),transparent_60%)]" />
              <div className="relative flex items-center gap-4">
                <div className="w-16 h-16 rounded-2xl bg-white/20 backdrop-blur flex items-center justify-center">
                  <ScanLine className="w-8 h-8" />
                </div>
                <div className="text-start flex-1">
                  <div className="text-xl font-extrabold">SCAN NOW</div>
                  <div className="text-sm opacity-90">باركود · صورة · فوري</div>
                </div>
                <div className="w-12 h-12 rounded-full bg-white text-primary font-black text-2xl flex items-center justify-center shadow-lg group-active:scale-90 transition">›</div>
              </div>
            </button>

            <AdBanner slot="home-top" size="medium" />
            <Link to="/search" className="block rounded-2xl border-2 border-primary/30 bg-gradient-to-br from-primary/10 via-primary/5 to-transparent p-4 active:scale-[0.98] transition">
              <div className="flex items-center gap-3">
                <div className="w-11 h-11 rounded-xl bg-primary text-primary-foreground flex items-center justify-center text-xl">🌍</div>
                <div className="flex-1">
                  <h3 className="font-bold text-sm text-foreground">
                    {lang === "ar" ? "محرك البحث الحلال العالمي" : lang === "fr" ? "Moteur de recherche Halal mondial" : "Global Halal Search Engine"}
                  </h3>
                  <p className="text-[11px] text-muted-foreground">
                    {lang === "ar" ? "منتجات · مكونات · شركات" : lang === "fr" ? "Produits · Ingrédients · Marques" : "Products · Ingredients · Brands"}
                  </p>
                </div>
                <span className="text-primary font-bold">›</span>
              </div>
            </Link>
            <ProductSearch onProductFound={handleSearchResult} />
            <ImageUpload
              onImageSelected={handleImageSelected}
              onBarcodeClick={() => setAppState("scan-barcode")}
              isAnalyzing={false}
            />
            <IngredientTextInput onAnalyze={analyzeText} />
            <ReferralCard />
            <AdBanner slot="home-mid" size="large" />
            <HowItWorks />
            <Testimonials />
            <TrustSignals />
            <AdBanner slot="home-bottom" size="medium" />
          </div>
        )}
        {(appState === "scan-barcode" || appState === "scan-photo") && (
          <ScanScreen
            initialMode={appState === "scan-photo" ? "photo" : "barcode"}
            onBarcode={handleBarcodeScan}
            onPhoto={handleImageSelected}
            onClose={() => setAppState("idle")}
          />
        )}
        {appState === "analyzing" && <AnalyzingState />}
        {appState === "results" && result && (
          <AnalysisResults result={result} imagePreview={imagePreview} onReset={handleReset} />
        )}

      </main>
      <InstallPrompt />
    </div>
  );
};

export default Index;
