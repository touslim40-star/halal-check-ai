import { useState, useCallback, useRef } from "react";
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
import { runScan, type ScanInput } from "@/lib/scanEngine";
import { Helmet } from "react-helmet-async";
import { ScanLine } from "lucide-react";

type AppState = "idle" | "analyzing" | "results" | "scan-barcode" | "scan-photo";


const Index = () => {
  const { t, lang } = useLanguage();
  const [appState, setAppState] = useState<AppState>("idle");
  const [imagePreview, setImagePreview] = useState<string>("");
  const [result, setResult] = useState<AnalysisResult | null>(null);
  const [rechecking, setRechecking] = useState(false);
  const lastInput = useRef<ScanInput | null>(null);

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

  /** Full pipeline: Scan → Understand → Analyze → Compare → Verify → Confidence → Result */
  const runPipeline = useCallback(async (input: ScanInput, preview?: string) => {
    lastInput.current = input;
    setImagePreview(preview ?? "");
    setResult(null);
    setAppState("analyzing");

    const outcome = await runScan(input, lang);

    if (outcome.ok !== true) {
      toast.error(outcome.message, { description: outcome.hint });
      setAppState("idle");
      return;
    }

    const analysis = outcome.result;
    setResult(analysis);
    if (!preview && analysis.image_url) setImagePreview(analysis.image_url);
    setAppState("results");

    if (analysis.harmful_ingredients?.length && navigator.vibrate) navigator.vibrate([100, 50, 100]);

    if (analysis.verification?.status === "conflict") {
      toast.warning(
        lang === "ar" ? "معلومات متعارضة — تحقق قبل الاعتماد على النتيجة"
        : lang === "fr" ? "Informations contradictoires — vérifiez avant de vous fier au résultat"
        : "Conflicting information — verify before relying on this result",
      );
    } else if (analysis.verification?.data_sufficient === false) {
      toast.info(
        lang === "ar" ? "لا توجد معلومات كافية للتحقق الكامل"
        : lang === "fr" ? "Informations insuffisantes pour une vérification complète"
        : "Not enough information for a full verification",
      );
    } else {
      toast.success(t("analysisComplete"));
    }

    logScanAndReward(analysis);
  }, [lang, t, logScanAndReward]);

  const handleRecheck = useCallback(async () => {
    if (!lastInput.current) return;
    setRechecking(true);
    const outcome = await runScan({ ...lastInput.current, recheck: true }, lang);
    setRechecking(false);
    if (outcome.ok !== true) {
      toast.error(outcome.message, { description: outcome.hint });
      return;
    }
    setResult(outcome.result);
    toast.success(
      lang === "ar" ? "تمت إعادة التحقق" : lang === "fr" ? "Vérification refaite" : "Re-verified",
    );
  }, [lang]);

  const analyzeText = useCallback(
    (ingredients_text: string, product_name: string) => runPipeline({ ingredients_text, product_name }),
    [runPipeline],
  );

  const handleImageSelected = useCallback(
    (_file: File, preview: string) => runPipeline({ image_base64: preview }, preview),
    [runPipeline],
  );

  const handleBarcodeScan = useCallback(
    (barcode: string) => runPipeline({ barcode }),
    [runPipeline],
  );

  const handleReset = useCallback(() => {
    setAppState("idle");
    setImagePreview("");
    setResult(null);
    lastInput.current = null;
  }, []);

  const handleSearchResult = useCallback((product: any) => {
    if (product.analysis_cache) {
      setResult(product.analysis_cache as AnalysisResult);
      setImagePreview(product.image_url || "");
      lastInput.current = product.barcode ? { barcode: product.barcode } : null;
      setAppState("results");
    } else if (product.barcode) {
      runPipeline({ barcode: product.barcode, product_name: product.name });
    } else {
      toast.info(t("errorAnalysis"));
    }
  }, [t, runPipeline]);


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
              className="group relative w-full overflow-hidden rounded-[1.75rem] bg-gradient-to-br from-primary via-emerald-600 to-primary text-primary-foreground p-6 shadow-2xl shadow-primary/30 active:scale-[0.98] transition-all duration-300 hover:shadow-primary/50"
            >
              <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(255,255,255,0.3),transparent_60%)]" />
              {/* Animated scanline sweep */}
              <div className="absolute inset-x-0 h-16 bg-gradient-to-b from-transparent via-white/25 to-transparent blur-sm animate-scanline pointer-events-none" />
              {/* Shine sweep on hover */}
              <div className="absolute inset-y-0 w-1/3 bg-gradient-to-r from-transparent via-white/20 to-transparent -skew-x-12 translate-x-[-150%] group-hover:translate-x-[350%] transition-transform duration-1000 pointer-events-none" />
              <div className="relative flex items-center gap-4">
                <div className="relative w-16 h-16">
                  <div className="absolute inset-0 rounded-2xl bg-white/30 blur-md animate-pulse-soft" />
                  <div className="relative w-16 h-16 rounded-2xl bg-white/20 backdrop-blur border border-white/30 flex items-center justify-center">
                    <ScanLine className="w-8 h-8" />
                  </div>
                </div>
                <div className="text-start flex-1">
                  <div className="text-2xl font-black tracking-wide drop-shadow-sm">
                    {lang === "ar" ? "افحص الآن" : lang === "fr" ? "SCANNER" : "SCAN NOW"}
                  </div>
                  <div className="text-sm opacity-90 font-medium">
                    {lang === "ar" ? "باركود · صورة · نتيجة فورية" : lang === "fr" ? "Code-barres · Photo · Instantané" : "Barcode · Photo · Instant"}
                  </div>
                </div>
                <div className="w-12 h-12 rounded-full bg-white text-primary font-black text-2xl flex items-center justify-center shadow-lg group-active:scale-90 group-hover:scale-110 transition-transform">›</div>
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
          <AnalysisResults result={result} imagePreview={imagePreview} onReset={handleReset} onRecheck={handleRecheck} rechecking={rechecking} />
        )}

      </main>
      <InstallPrompt />
    </div>
  );
};

export default Index;
