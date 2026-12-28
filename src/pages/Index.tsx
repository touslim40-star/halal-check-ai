import { lazy, Suspense, useState, useCallback, useRef, useEffect } from "react";
import { Link } from "react-router-dom";
import AppHeader from "@/components/AppHeader";
import HeroSection from "@/components/HeroSection";
import ImageUpload from "@/components/ImageUpload";
import ProductSearch from "@/components/ProductSearch";



import TrustSignals from "@/components/TrustSignals";
import HowItWorks from "@/components/HowItWorks";
import InstallPrompt from "@/components/InstallPrompt";
import IngredientTextInput from "@/components/IngredientTextInput";
import ReferralCard from "@/components/ReferralCard";
import PremiumBanner from "@/components/PremiumBanner";
import OfflineModePack from "@/components/OfflineModePack";
import OfflineCameraCapture from "@/components/OfflineCameraCapture";

import SmartLabelGuide from "@/components/SmartLabelGuide";
import type { AnalysisResult } from "@/components/AnalysisResults";
import { toast } from "sonner";
import { useLanguage } from "@/contexts/LanguageContext";
import { runScan, type ScanInput } from "@/lib/scanEngine";
import { Helmet } from "react-helmet-async";

type AppState = "idle" | "advanced-scan" | "analyzing" | "results" | "scan-barcode" | "scan-photo";

const AnalyzingState = lazy(() => import("@/components/AnalyzingState"));
const AnalysisResults = lazy(() => import("@/components/AnalysisResults"));
const ScanScreen = lazy(() => import("@/components/ScanScreen"));
const AdvancedProductScan = lazy(() => import("@/components/AdvancedProductScan"));


const Index = () => {
  const { t, lang, analysisLanguage } = useLanguage();
  const [appState, setAppState] = useState<AppState>(() => {
    if (typeof window === "undefined") return "idle";
    const requestedScan = new URLSearchParams(window.location.search).get("scan");
    return requestedScan === "barcode" ? "scan-barcode" : requestedScan === "photo" ? "scan-photo" : "idle";
  });
  const [imagePreview, setImagePreview] = useState<string>("");
  const [result, setResult] = useState<AnalysisResult | null>(null);
  const [rechecking, setRechecking] = useState(false);
  const lastInput = useRef<ScanInput | null>(null);
  const scanController = useRef<AbortController | null>(null);
  const manualSection = useRef<HTMLDivElement>(null);

  useEffect(() => () => scanController.current?.abort(), []);

  /** Full pipeline: Scan → Understand → Analyze → Compare → Verify → Confidence → Result */
  const runPipeline = useCallback(async (input: ScanInput, preview?: string) => {
    scanController.current?.abort();
    const controller = new AbortController();
    scanController.current = controller;
    lastInput.current = input;
    setImagePreview(preview ?? "");
    setResult(null);
    setAppState("analyzing");

    const outcome = await runScan(input, lang, controller.signal, analysisLanguage);
    if (controller.signal.aborted) return;

    if (outcome.ok !== true) {
      toast.error(outcome.message, { description: outcome.hint });
      setAppState("idle");
      return;
    }

    const analysis = outcome.result;
    setResult(analysis);
    if (!preview && analysis.image_url) setImagePreview(analysis.image_url);
    setAppState("results");
    if (analysis.scan_reward?.awarded && analysis.scan_reward.points > 0) {
      const earned = analysis.scan_reward.points;
      toast.success(lang === "ar" ? "🎁 ربحت " + earned + " نقاط على هذا الفحص!" : lang === "fr" ? "🎁 Vous avez gagné " + earned + " points pour cette analyse !" : "🎁 You earned " + earned + " points for this scan!");
    }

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
  }, [lang, t, analysisLanguage]);

  const handleRecheck = useCallback(async () => {
    if (!lastInput.current) return;
    setRechecking(true);
    scanController.current?.abort();
    const controller = new AbortController();
    scanController.current = controller;
    const outcome = await runScan({ ...lastInput.current, recheck: true }, lang, controller.signal, analysisLanguage);
    if (controller.signal.aborted) return;
    setRechecking(false);
    if (outcome.ok !== true) {
      toast.error(outcome.message, { description: outcome.hint });
      return;
    }
    setResult(outcome.result);
    toast.success(
      lang === "ar" ? "تمت إعادة التحقق" : lang === "fr" ? "Vérification refaite" : "Re-verified",
    );
  }, [lang, analysisLanguage]);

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
    scanController.current?.abort();
    setRechecking(false);
    setAppState("idle");
    setImagePreview("");
    setResult(null);
    lastInput.current = null;
  }, []);

  const handleSearchResult = useCallback((product: any) => {
    // Re-run barcode lookups so the selected AI output language and current evidence rules apply.
    if (product.barcode) {
      runPipeline({ barcode: product.barcode, product_name: product.name });
    } else if (product.analysis_cache) {
      setResult(product.analysis_cache as AnalysisResult);
      setImagePreview(product.image_url || "");
      lastInput.current = null;
      setAppState("results");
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
    <div className="home-page relative isolate min-h-screen transition-colors">
      <div aria-hidden="true" className="home-ambient pointer-events-none absolute inset-0 -z-10 overflow-hidden"><div className="home-aurora home-aurora-one" /><div className="home-aurora home-aurora-two" /><div className="home-ambient-grid" /></div>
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
      <main className="container max-w-5xl pb-24 pt-5 px-4 sm:pt-8">
        {appState === "idle" && (
          <div className="space-y-6">
            <HeroSection onScan={() => setAppState("scan-photo")} onAdvanced={() => setAppState("advanced-scan")} onBarcode={() => setAppState("scan-barcode")} onManual={() => manualSection.current?.scrollIntoView({ behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth", block: "center" })} />
            <section aria-label={lang === "ar" ? "أدوات سريعة" : lang === "fr" ? "Accès rapide" : "Quick access"} className="mx-auto grid max-w-3xl gap-3 sm:grid-cols-3">
              <Link to="/المرافق-الذكي" className="group flex min-h-[116px] items-center gap-3 rounded-2xl border border-primary/25 bg-gradient-to-br from-primary/10 via-card to-cyan-500/[0.04] p-4 shadow-sm transition duration-200 hover:-translate-y-1 hover:border-primary/50 hover:shadow-lg">
                <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-primary/15 text-primary"><span className="text-2xl">🤖</span></span>
                <span className="min-w-0 flex-1">
                  <span className="block text-sm font-black text-foreground">{t("homeAssistantTitle")}</span>
                  <span className="mt-1 block text-xs leading-5 text-muted-foreground">{t("homeAssistantDesc")}</span>
                  <span className="mt-2 block text-[10px] font-bold text-primary">{t("homeAssistantBadge")}</span>
                </span>
                <span aria-hidden="true" className="text-xl font-black text-primary transition group-hover:translate-x-1">›</span>
              </Link>

              <Link to="/مقارنة-المنتجات" className="group flex min-h-[116px] items-center gap-3 rounded-2xl border border-cyan-500/25 bg-gradient-to-br from-cyan-500/10 via-card to-blue-500/[0.04] p-4 shadow-sm transition duration-200 hover:-translate-y-1 hover:border-cyan-500/50 hover:shadow-lg">
                <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-cyan-500/15 text-2xl">⚖️</span>
                <span className="min-w-0 flex-1">
                  <span className="block text-sm font-black text-foreground">{t("comparisonTitle")}</span>
                  <span className="mt-1 block text-xs leading-5 text-muted-foreground">{t("comparisonDesc")}</span>
                </span>
                <span aria-hidden="true" className="text-xl font-black text-cyan-600 transition group-hover:translate-x-1">›</span>
              </Link>

              <Link to="/سلة-الحلال" className="group flex min-h-[116px] items-center gap-3 rounded-2xl border border-amber-500/25 bg-gradient-to-br from-amber-500/10 via-card to-orange-500/[0.04] p-4 shadow-sm transition duration-200 hover:-translate-y-1 hover:border-amber-500/50 hover:shadow-lg">
                <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-amber-500/15 text-2xl">🧺</span>
                <span className="min-w-0 flex-1">
                  <span className="block text-sm font-black text-foreground">{lang === "ar" ? "سلة الحلال الذكية" : lang === "fr" ? "Panier halal intelligent" : "Smart halal basket"}</span>
                  <span className="mt-1 block text-xs leading-5 text-muted-foreground">{lang === "ar" ? "نظّم مشترياتك وقارن الأسعار التي تدخلها بنفسك." : lang === "fr" ? "Organisez vos achats et comparez les prix saisis." : "Organize your shopping and compare prices you enter."}</span>
                </span>
                <span aria-hidden="true" className="text-xl font-black text-amber-600 transition group-hover:translate-x-1">›</span>
              </Link>
            </section>

            <div className="mx-auto max-w-2xl space-y-6">
   <OfflineModePack />
              <OfflineCameraCapture onImageSelected={handleImageSelected} />           
              
            {/* 2. بطاقة دعم وتطوير المشروع ☕ */}
            <div className="rounded-2xl border border-emerald-500/30 bg-gradient-to-r from-emerald-500/10 via-emerald-500/5 to-transparent p-4 shadow-sm transition hover:border-emerald-500/50">
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-600 text-xl text-white shadow-md">
                    ☕
                  </div>
                  <div>
                    <h3 className="text-sm font-bold text-foreground">
                      {t("supportTitle")}
                    </h3>
                    <p className="text-[11px] text-muted-foreground">
                      {t("supportDesc")}
                    </p>
                  </div>
                </div>
                <a
                  href="https://buymeacoffee.com"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 rounded-xl bg-emerald-600 px-3.5 py-2 text-xs font-bold text-white shadow transition hover:bg-emerald-700 active:scale-95"
                >
                  <span>{t("supportButton")}</span>
                  <span>›</span>
                </a>
              </div>
            </div>

            <Link to="/search" className="block rounded-2xl border-2 border-primary/30 bg-gradient-to-br from-primary/10 via-primary/5 to-transparent p-4 active:scale-[0.98] transition">
              <div className="flex items-center gap-3">
                <div className="w-11 h-11 rounded-xl bg-primary text-primary-foreground flex items-center justify-center text-xl">🌍</div>
                <div className="flex-1">
                  <h3 className="font-bold text-sm text-foreground">
                    {t("globalSearchTitle")}
                  </h3>
                  <p className="text-[11px] text-muted-foreground">
                    {t("globalSearchDesc")}
                  </p>
                </div>
                <span className="text-primary font-bold">›</span>
              </div>
            </Link>
            <SmartLabelGuide />
            <ProductSearch onProductFound={handleSearchResult} />
            <ImageUpload
              onImageSelected={handleImageSelected}
              onBarcodeClick={() => setAppState("scan-barcode")}
              isAnalyzing={false}
            />
            <div ref={manualSection} className="scroll-mt-24"><IngredientTextInput onAnalyze={analyzeText} /></div>
            <PremiumBanner />
            <ReferralCard />
            <HowItWorks />
            <TrustSignals />
            </div>
          </div>
        )}
        <Suspense fallback={<div className="grid min-h-[260px] place-items-center" role="status" aria-label="Loading scan interface"><span className="h-7 w-7 animate-spin rounded-full border-2 border-primary/25 border-t-primary" /></div>}>
        {appState === "advanced-scan" && (
          <AdvancedProductScan
            onAnalyze={(images, productName) => {
              void runPipeline({ images_base64: images, product_name: productName }, images[0]);
            }}
            onClose={() => setAppState("idle")}
          />
        )}
        {(appState === "scan-barcode" || appState === "scan-photo") && (
          <ScanScreen
            initialMode={appState === "scan-photo" ? "photo" : "barcode"}
            onBarcode={handleBarcodeScan}
            onPhoto={handleImageSelected}
            onClose={() => setAppState("idle")}
          />
        )}
        {appState === "analyzing" && <AnalyzingState imagePreview={imagePreview} onCancel={handleReset} />}
        {appState === "results" && result && (
          <AnalysisResults result={result} imagePreview={imagePreview} onReset={handleReset} onRecheck={handleRecheck} rechecking={rechecking} />
        )}
        </Suspense>
      </main>
      <InstallPrompt />
    </div>
  );
};

export default Index;
