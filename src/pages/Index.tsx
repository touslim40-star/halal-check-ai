import { lazy, Suspense, useState, useCallback, useRef, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import AppHeader from "@/components/AppHeader";
import HeroSection from "@/components/HeroSection";











import type { AnalysisResult } from "@/components/AnalysisResults";
import { toast } from "sonner";
import { useLanguage } from "@/contexts/LanguageContext";
import { runScan, type ScanInput } from "@/lib/scanEngine";
import { Helmet } from "react-helmet-async";
import { Camera, ScanBarcode, Utensils, Crown } from "lucide-react";
import { checkScanQuota } from "@/lib/scanQuota";

type AppState = "idle" | "advanced-scan" | "analyzing" | "results" | "scan-barcode" | "scan-photo" | "scan-plate";

const AnalyzingState = lazy(() => import("@/components/AnalyzingState"));
const AnalysisResults = lazy(() => import("@/components/AnalysisResults"));
const ScanScreen = lazy(() => import("@/components/ScanScreen"));
const AdvancedProductScan = lazy(() => import("@/components/AdvancedProductScan"));
const HowItWorks = lazy(() => import("@/components/HowItWorks"));
const InstallPrompt = lazy(() => import("@/components/InstallPrompt"));
const ReferralCard = lazy(() => import("@/components/ReferralCard"));
const PremiumBanner = lazy(() => import("@/components/PremiumBanner"));
const OfflineModePack = lazy(() => import("@/components/OfflineModePack"));
const OfflineCameraCapture = lazy(() => import("@/components/OfflineCameraCapture"));
const TrustSignals = lazy(() => import("@/components/TrustSignals"));
const ProductSearch = lazy(() => import("@/components/ProductSearch"));
const IngredientTextInput = lazy(() => import("@/components/IngredientTextInput"));
const SmartLabelGuide = lazy(() => import("@/components/SmartLabelGuide"));


const Index = () => {
  const { t, lang, analysisLanguage } = useLanguage();
  const navigate = useNavigate();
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
  const belowFoldSentinel = useRef<HTMLDivElement>(null);
  const [showBelowFold, setShowBelowFold] = useState(false);
  const [scrollToManual, setScrollToManual] = useState(false);

  useEffect(() => () => scanController.current?.abort(), []);
  // Load secondary homepage tools only when the visitor approaches them.
  useEffect(() => {
    if (appState !== "idle" || showBelowFold) return;
    const target = belowFoldSentinel.current;
    if (!target) return;
    if (!("IntersectionObserver" in window)) {
      setShowBelowFold(true);
      return;
    }
    const observer = new IntersectionObserver((entries) => {
      if (entries.some((entry) => entry.isIntersecting)) {
        setShowBelowFold(true);
        observer.disconnect();
      }
    }, { rootMargin: "100px 0px" });
    observer.observe(target);
    return () => observer.disconnect();
  }, [appState, showBelowFold]);

  useEffect(() => {
    if (!scrollToManual || !showBelowFold || !manualSection.current) return;
    manualSection.current.scrollIntoView({
      behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth",
      block: "center",
    });
    setScrollToManual(false);
  }, [scrollToManual, showBelowFold]);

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
    (_file: File, preview: string) => runPipeline({ image_base64: preview, image_mode: "ingredients" }, preview),
    [runPipeline],
  );

  const handlePlateImageSelected = useCallback(
    (_file: File, preview: string) => runPipeline({ image_base64: preview, image_mode: "plate" }, preview),
    [runPipeline],
  );

  const openPlateScanner = useCallback(async () => {
    const quota = await checkScanQuota();
    if (quota.tier !== "vip") {
      toast.info(
        lang === "ar" ? "عدسة الطبق ميزة حصرية لمشتركي VIP." : lang === "fr" ? "La lentille des plats est réservée à VIP." : "Meal Lens is a VIP-only feature.",
      );
      navigate("/pricing");
      return;
    }
    setAppState("scan-plate");
  }, [lang, navigate]);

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

  const seoTitle = lang === "ar" ? "فاحص المنتجات الحلال بالذكاء الاصطناعي والباركود | HalalCheck AI" :
                   lang === "fr" ? "Scanner halal IA : ingrédients et code-barres | HalalCheck AI" :
                   "AI Halal Ingredient & Barcode Checker | HalalCheck AI";
  const seoDesc = lang === "ar" ? "هل المنتج حلال؟ افحص مكونات الطعام ومستحضرات التجميل بالصور أو الباركود. تعرّف على المضافات الغذائية وأرقام E مثل E471 والجيلاتين، واعرف ما يحتاج إلى تحقق." :
                  lang === "fr" ? "Vérifiez les ingrédients des aliments et cosmétiques par photo ou code-barres. Comprenez les additifs alimentaires et les ingrédients à vérifier." :
                  "Check food and cosmetic ingredients with a photo or barcode. Understand food additives, E-numbers such as E471, gelatin, and ingredients that need verification."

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
            <HeroSection onScan={() => setAppState("scan-photo")} onAdvanced={() => setAppState("advanced-scan")} onBarcode={() => setAppState("scan-barcode")} onManual={() => { setShowBelowFold(true); setScrollToManual(true); }} />
            <section aria-label={lang === "ar" ? "طرق الفحص الثلاث" : lang === "fr" ? "Trois méthodes d’analyse" : "Three scan methods"} className="mx-auto grid max-w-4xl gap-3 sm:grid-cols-3">
              <button type="button" onClick={() => setAppState("scan-barcode")} className="group min-h-[150px] rounded-2xl border border-primary/30 bg-gradient-to-br from-primary/15 via-card to-cyan-500/[0.06] p-4 text-start shadow-sm transition hover:-translate-y-1 hover:shadow-lg">
                <span className="mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-primary/15 text-primary"><ScanBarcode className="h-6 w-6" /></span>
                <span className="block font-black text-foreground">{lang === "ar" ? "1. فحص الباركود" : lang === "fr" ? "1. Scanner le code-barres" : "1. Barcode scan"}</span>
                <span className="mt-1 block text-xs leading-5 text-muted-foreground">{lang === "ar" ? "ابحث عن المنتج برقم GTIN وتحقق من بياناته المتاحة." : lang === "fr" ? "Recherchez le produit avec son GTIN et vérifiez les données disponibles." : "Look up a product by GTIN and review the available data."}</span>
              </button>
              <button type="button" onClick={() => setAppState("scan-photo")} className="group min-h-[150px] rounded-2xl border border-emerald-500/30 bg-gradient-to-br from-emerald-500/10 via-card to-lime-500/[0.05] p-4 text-start shadow-sm transition hover:-translate-y-1 hover:shadow-lg">
                <span className="mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-500/15 text-emerald-600"><Camera className="h-6 w-6" /></span>
                <span className="block font-black text-foreground">{lang === "ar" ? "2. تصوير قائمة المكونات" : lang === "fr" ? "2. Photo des ingrédients" : "2. Ingredient-list photo"}</span>
                <span className="mt-1 block text-xs leading-5 text-muted-foreground">{lang === "ar" ? "صوّر الملصق بوضوح لاستخراج المكونات وأرقام E." : lang === "fr" ? "Photographiez clairement l’étiquette pour lire les ingrédients et les numéros E." : "Photograph the label clearly to read ingredients and E-numbers."}</span>
              </button>
              <button type="button" onClick={() => void openPlateScanner()} className="group relative min-h-[150px] rounded-2xl border border-violet-500/35 bg-gradient-to-br from-violet-500/12 via-card to-fuchsia-500/[0.05] p-4 text-start shadow-sm transition hover:-translate-y-1 hover:shadow-lg">
                <span className="absolute end-3 top-3 inline-flex items-center gap-1 rounded-full bg-violet-500/10 px-2 py-1 text-[10px] font-black text-violet-600"><Crown className="h-3 w-3" /> VIP</span>
                <span className="mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-violet-500/15 text-violet-600"><Utensils className="h-6 w-6" /></span>
                <span className="block font-black text-foreground">{lang === "ar" ? "3. عدسة الطبق VIP" : lang === "fr" ? "3. Lentille du plat VIP" : "3. VIP Meal Lens"}</span>
                <span className="mt-1 block text-xs leading-5 text-muted-foreground">{lang === "ar" ? "تتعرف على الأطعمة الظاهرة في الطبق وتوضح ما لا يمكن للصورة إثباته." : lang === "fr" ? "Identifie les aliments visibles et explique ce que la photo ne peut pas confirmer." : "Recognizes visible foods and explains what the photo cannot verify."}</span>
              </button>
            </section>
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

            <div ref={belowFoldSentinel} className="min-h-8" aria-hidden={!showBelowFold}>
              {showBelowFold && (
                <Suspense fallback={<div className="min-h-24" aria-hidden="true" />}>
                  <div className="mx-auto max-w-2xl space-y-6">
                    <OfflineModePack />
                    <OfflineCameraCapture onImageSelected={handleImageSelected} />
                    <InstallPrompt />
                    <div className="rounded-2xl border border-emerald-500/30 bg-gradient-to-r from-emerald-500/10 via-emerald-500/5 to-transparent p-4 shadow-sm transition hover:border-emerald-500/50">
                      <div className="flex items-center justify-between gap-3">
                        <div className="flex items-center gap-3">
                          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-600 text-xl text-white shadow-md">☕</div>
                          <div>
                            <h3 className="text-sm font-bold text-foreground">{t("supportTitle")}</h3>
                            <p className="text-[11px] text-muted-foreground">{t("supportDesc")}</p>
                          </div>
                        </div>
                        <a href="https://buymeacoffee.com" target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 rounded-xl bg-emerald-600 px-3.5 py-2 text-xs font-bold text-white shadow transition hover:bg-emerald-700 active:scale-95">
                          <span>{t("supportButton")}</span><span>›</span>
                        </a>
                      </div>
                    </div>
                    <Link to="/search" className="block rounded-2xl border-2 border-primary/30 bg-gradient-to-br from-primary/10 via-primary/5 to-transparent p-4 active:scale-[0.98] transition">
                      <div className="flex items-center gap-3">
                        <div className="w-11 h-11 rounded-xl bg-primary text-primary-foreground flex items-center justify-center text-xl">🌍</div>
                        <div className="flex-1">
                          <h3 className="font-bold text-sm text-foreground">{t("globalSearchTitle")}</h3>
                          <p className="text-[11px] text-muted-foreground">{t("globalSearchDesc")}</p>
                        </div>
                        <span className="text-primary font-bold">›</span>
                      </div>
                    </Link>
                    <SmartLabelGuide />
                    <ProductSearch onProductFound={handleSearchResult} />
                    <div ref={manualSection} className="scroll-mt-24"><IngredientTextInput onAnalyze={analyzeText} /></div>
                    <PremiumBanner />
                    <ReferralCard />
                    <HowItWorks />
                    <TrustSignals />
                  </div>
                </Suspense>
              )}
            </div>
            <section aria-labelledby="home-search-guide-title" className="mt-8 space-y-5 rounded-3xl border border-primary/15 bg-card/70 p-5 shadow-sm sm:p-7">
              <div className="space-y-2">
                <p className="text-xs font-bold uppercase tracking-wider text-primary">{lang === "ar" ? "دليل فحص المكونات" : lang === "fr" ? "Guide des ingrédients" : "Ingredient checking guide"}</p>
                <h2 id="home-search-guide-title" className="text-xl font-black leading-relaxed text-foreground sm:text-2xl">
                  {lang === "ar" ? "كيف تعرف مكونات المنتج وهل يحتاج إلى تحقق؟" : lang === "fr" ? "Comment vérifier les ingrédients d’un produit ?" : "How can you check a product’s ingredients?"}
                </h2>
                <p className="text-sm leading-8 text-muted-foreground">
                  {lang === "ar"
                    ? "يساعدك HalalCheck AI على قراءة قائمة مكونات الأغذية ومستحضرات التجميل، والبحث عن دلالات المضافات الغذائية وأرقام E، وفهم المعلومات المتاحة حول المكونات التي قد يكون مصدرها غير واضح. امسح الباركود أو صوّر الملصق أو أدخل المكونات يدويًا."
                    : lang === "fr"
                    ? "HalalCheck AI vous aide à lire les listes d’ingrédients alimentaires et cosmétiques, à comprendre les additifs et les numéros E, et à repérer les informations qui nécessitent une vérification. Scannez un code-barres, photographiez l’étiquette ou saisissez les ingrédients."
                    : "HalalCheck AI helps you read food and cosmetic ingredient lists, understand food additives and E-numbers, and identify information that may need further checking. Scan a barcode, photograph a label, or enter the ingredients manually."}
                </p>
              </div>
              <div className="grid gap-3 md:grid-cols-2">
                <details className="rounded-2xl border border-border/70 bg-background/70 p-4">
                  <summary className="cursor-pointer font-bold text-foreground">
                    {lang === "ar" ? "هل E471 حلال؟" : lang === "fr" ? "E471 est-il halal ?" : "Is E471 halal?"}
                  </summary>
                  <p className="mt-3 text-sm leading-7 text-muted-foreground">
                    {lang === "ar"
                      ? "يرتبط الحكم على E471 بمصدر المواد الدهنية وطريقة التصنيع وشهادة المنتج. لا يكفي رقم المضاف وحده للجزم؛ راجع بيانات الشركة أو جهة اعتماد موثوقة عند غياب المصدر."
                      : lang === "fr"
                      ? "Le statut de E471 dépend notamment de l’origine des matières grasses et des informations du fabricant. Le numéro seul ne permet pas toujours de conclure : vérifiez la documentation ou une certification fiable."
                      : "The status of E471 can depend on the source of the fats and the manufacturer's information. The additive number alone may not be enough; check product documentation or a reliable certification."}
                  </p>
                </details>
                <details className="rounded-2xl border border-border/70 bg-background/70 p-4">
                  <summary className="cursor-pointer font-bold text-foreground">
                    {lang === "ar" ? "هل الجيلاتين حلال؟" : lang === "fr" ? "La gélatine est-elle halal ?" : "Is gelatin halal?"}
                  </summary>
                  <p className="mt-3 text-sm leading-7 text-muted-foreground">
                    {lang === "ar"
                      ? "يعتمد الأمر على مصدر الجيلاتين وشهادة المنتج؛ فقد تختلف المصادر وطرق المعالجة. ابحث عن توضيح صريح من الشركة أو شهادة حلال موثوقة بدل الاعتماد على الاسم وحده."
                      : lang === "fr"
                      ? "Cela dépend de la source de la gélatine et de la certification du produit. Recherchez une déclaration claire du fabricant ou une certification halal fiable."
                      : "It depends on the gelatin source and the product's certification. Look for a clear manufacturer statement or a reliable halal certification rather than relying on the ingredient name alone."}
                  </p>
                </details>
                <details className="rounded-2xl border border-border/70 bg-background/70 p-4">
                  <summary className="cursor-pointer font-bold text-foreground">
                    {lang === "ar" ? "كيف أفحص منتجًا بالباركود أو الصورة؟" : lang === "fr" ? "Comment scanner un produit par code-barres ou photo ?" : "How do I scan a product by barcode or photo?"}
                  </summary>
                  <p className="mt-3 text-sm leading-7 text-muted-foreground">
                    {lang === "ar"
                      ? "افتح الفحص، ثم امسح الباركود أو التقط صورة واضحة لقائمة المكونات. يمكنك أيضًا إدخال النص يدويًا. قارن النتيجة بملصق العبوة ومعلومات الشركة، لأن قواعد البيانات قد لا تحتوي دائمًا على أحدث البيانات."
                      : lang === "fr"
                      ? "Ouvrez le scanner, lisez le code-barres ou prenez une photo nette de la liste des ingrédients. Vous pouvez aussi saisir le texte. Comparez toujours le résultat avec l’étiquette et les informations du fabricant."
                      : "Open the scanner, scan the barcode, or take a clear photo of the ingredient list. You can also type the ingredients. Compare the result with the package label and manufacturer information because databases may not always be up to date."}
                  </p>
                </details>
                <details className="rounded-2xl border border-border/70 bg-background/70 p-4">
                  <summary className="cursor-pointer font-bold text-foreground">
                    {lang === "ar" ? "هل يفحص التطبيق مستحضرات التجميل أيضًا؟" : lang === "fr" ? "L’application vérifie-t-elle aussi les cosmétiques ?" : "Can it check cosmetic ingredients too?"}
                  </summary>
                  <p className="mt-3 text-sm leading-7 text-muted-foreground">
                    {lang === "ar"
                      ? "نعم، يمكنك إدخال قائمة مكونات مستحضرات التجميل أو تصويرها لفهم المكونات ومصادر المعلومات المتاحة. الفحص أداة مساعدة ولا يُعد شهادة اعتماد أو فتوى نهائية."
                      : lang === "fr"
                      ? "Oui. Vous pouvez saisir ou photographier la liste des ingrédients cosmétiques. L’analyse est une aide à la compréhension, pas une certification ni un avis religieux définitif."
                      : "Yes. You can enter or photograph a cosmetic ingredient list to understand the ingredients and available information. The scan is an informational aid, not a certification or a final religious ruling."}
                  </p>
                </details>
              </div>
              <p className="text-xs leading-6 text-muted-foreground">
                {lang === "ar"
                  ? "ملاحظة: نتائج الفحص معلوماتية وتعتمد على البيانات المتاحة؛ تحقّق من الملصق والشركة وجهة الاعتماد عند الحاجة."
                  : lang === "fr"
                  ? "Remarque : les résultats dépendent des données disponibles. Vérifiez l’étiquette, le fabricant et l’organisme de certification si nécessaire."
                  : "Note: results depend on available data. Check the label, manufacturer, and certification body when needed."}
              </p>
            </section>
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
        {(appState === "scan-barcode" || appState === "scan-photo" || appState === "scan-plate") && (
          <ScanScreen
            initialMode={appState === "scan-barcode" ? "barcode" : "photo"}
            lockMode={appState === "scan-plate"}
            purpose={appState === "scan-plate" ? "plate" : "ingredients"}
            onBarcode={handleBarcodeScan}
            onPhoto={appState === "scan-plate" ? handlePlateImageSelected : handleImageSelected}
            onClose={() => setAppState("idle")}
          />
        )}
        {appState === "analyzing" && <AnalyzingState imagePreview={imagePreview} onCancel={handleReset} />}
        {appState === "results" && result && (
          <AnalysisResults result={result} imagePreview={imagePreview} onReset={handleReset} onRecheck={handleRecheck} rechecking={rechecking} />
        )}
        </Suspense>
      </main>
    </div>
  );
};

export default Index;
