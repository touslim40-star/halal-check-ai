import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useLanguage } from "@/contexts/LanguageContext";
import { Language } from "@/i18n/translations";
import { ANALYSIS_LANGUAGES } from "@/lib/analysisLanguages";
import { Button } from "@/components/ui/button";
import { ChevronRight, ChevronLeft, ScanLine, Camera, Bot, Gift, Crown, Globe2, Check, Sparkles, CloudUpload, Trophy, ShieldCheck, Play } from "lucide-react";
import { cn } from "@/lib/utils";

const ONBOARD_KEY = "hc_onboarded_v1";

type LocalizedText = Partial<Record<Language, string>>;

type Slide = {
  icon: React.ComponentType<{ className?: string }>;
  emoji: string;
  gradient: string;
  title: LocalizedText;
  desc: LocalizedText;
};

const SLIDES: Slide[] = [
  {
    icon: ScanLine, emoji: "🧠",
    gradient: "from-emerald-500 via-teal-500 to-cyan-500",
    title: { ar: "فحص حلال بالذكاء الاصطناعي", fr: "Scanner Halal par IA", en: "AI-Powered Halal Scanner" },
    desc: { ar: "افحص أي منتج فوراً واحصل على تحليل حلال دقيق مدعوم بالذكاء الاصطناعي.", fr: "Scannez n'importe quel produit et obtenez une analyse halal instantanée par IA.", en: "Scan any product instantly and get precise halal analysis powered by AI." },
  },
  {
    icon: Camera, emoji: "📷",
    gradient: "from-blue-500 via-indigo-500 to-purple-500",
    title: { ar: "كاميرا ذكية للتحليل", fr: "Caméra intelligente", en: "Smart Camera Analysis" },
    desc: { ar: "امسح الباركود، صوّر المكونات، وحلّل الصور بضغطة واحدة.", fr: "Scannez le code-barres, les ingrédients et analysez des photos.", en: "Scan barcodes, ingredients, and analyze photos in one tap." },
  },
  {
    icon: Bot, emoji: "🤖",
    gradient: "from-fuchsia-500 via-pink-500 to-rose-500",
    title: { ar: "مساعد حلال شخصي", fr: "Assistant Halal personnel", en: "Personal Halal AI Assistant" },
    desc: { ar: "اسأل، احصل على توصيات وشروحات مفصّلة من مساعدك الذكي.", fr: "Posez des questions, recevez des recommandations et explications.", en: "Ask questions, get recommendations and detailed explanations." },
  },
  {
    icon: Gift, emoji: "🎁",
    gradient: "from-amber-400 via-orange-500 to-red-500",
    title: { ar: "مكافآت وإنجازات", fr: "Récompenses & Succès", en: "Rewards & Achievements" },
    desc: { ar: "اكسب النقاط، افتح الشارات، وشارك في الفعاليات اليومية.", fr: "Gagnez des points, débloquez des badges et participez aux événements.", en: "Earn points, unlock badges, and join daily events." },
  },
  {
    icon: Crown, emoji: "💎",
    gradient: "from-yellow-400 via-amber-500 to-yellow-600",
    title: { ar: "تجربة Premium فاخرة", fr: "Expérience Premium", en: "Premium Experience" },
    desc: { ar: "فحوصات غير محدودة، ذكاء اصطناعي أسرع، وميزات حصرية.", fr: "Scans illimités, IA plus rapide, fonctionnalités exclusives.", en: "Unlimited scans, faster AI, and exclusive features." },
  },
  {
    icon: Globe2, emoji: "🌍",
    gradient: "from-emerald-600 via-green-500 to-lime-500",
    title: { ar: "منظومة حلال عالمية", fr: "Écosystème Halal Mondial", en: "Global Halal Ecosystem" },
    desc: { ar: "منتجات، متاجر، مطاعم، ومجتمع نابض بالحياة — كل هذا في مكان واحد.", fr: "Produits, marché, restaurants et communauté — tout au même endroit.", en: "Products, marketplace, restaurants, and a vibrant community — all in one place." },
  },
];

const LANG_FLAGS: Partial<Record<Language, string>> = {
  ar: "🇩🇿", en: "🇬🇧", fr: "🇫🇷", es: "🇪🇸", de: "🇩🇪", pt: "🇵🇹",
  it: "🇮🇹", nl: "🇳🇱", tr: "🇹🇷", ur: "🇵🇰", fa: "🇮🇷", id: "🇮🇩",
  ms: "🇲🇾", bn: "🇧🇩", hi: "🇮🇳", ru: "🇷🇺", zh: "🇨🇳", ja: "🇯🇵",
  ko: "🇰🇷", sw: "🇰🇪", ha: "🇳🇬", yo: "🇳🇬", am: "🇪🇹", th: "🇹🇭",
  vi: "🇻🇳", pl: "🇵🇱", uk: "🇺🇦", sv: "🇸🇪", el: "🇬🇷", he: "🇮🇱",
};

const LANG_OPTIONS = ANALYSIS_LANGUAGES.map((item) => ({
  code: item.code as Language,
  native: item.native,
  english: item.name,
  flag: LANG_FLAGS[item.code] ?? "🌐",
}));

const Onboarding = () => {
  const { lang, setLang } = useLanguage();
  const navigate = useNavigate();
  const [step, setStep] = useState<"splash" | "lang" | "slides" | "value">("lang");
  const [slideIdx, setSlideIdx] = useState(0);

  // Auto-advance splash after 2.4s
  useEffect(() => {
    if (step !== "splash") return;
    const t = setTimeout(() => setStep("lang"), 2400);
    return () => clearTimeout(t);
  }, [step]);


  const markDone = () => { try { localStorage.setItem(ONBOARD_KEY, "1"); } catch {} };
  const finish = () => { markDone(); navigate("/تسجيل-الدخول", { replace: true }); };
  const tryDemo = () => { markDone(); navigate("/", { replace: true }); };

  // ---- Splash step ----
  if (step === "splash") {
    const SPLASH_MS = 2400;
    return (
      <div className="min-h-[100dvh] bg-gradient-to-br from-emerald-700 via-teal-700 to-cyan-800 flex items-center justify-center overflow-hidden relative">
        {/* Animated background orbs */}
        <div className="absolute -top-20 -left-20 w-72 h-72 rounded-full bg-emerald-400/30 blur-3xl animate-float" />
        <div className="absolute -bottom-20 -right-20 w-80 h-80 rounded-full bg-cyan-400/30 blur-3xl animate-float" style={{ animationDelay: "1s" }} />
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_50%,rgba(255,255,255,0.18),transparent_60%)]" />

        {/* Skip splash */}
        <button
          onClick={() => setStep("lang")}
          className="absolute top-5 end-5 z-10 text-xs text-white/80 hover:text-white bg-white/10 backdrop-blur-md border border-white/20 rounded-full px-4 py-1.5 transition-colors"
        >
          {lang === "ar" ? "تخطي" : lang === "fr" ? "Passer" : "Skip"}
        </button>

        <div className="relative flex flex-col items-center">
          {/* Pulsing rings */}
          <div className="absolute top-0 w-32 h-32 rounded-[2rem] border-2 border-white/40 animate-onb-ring" />
          <div className="absolute top-0 w-32 h-32 rounded-[2rem] border-2 border-white/30 animate-onb-ring" style={{ animationDelay: "0.6s" }} />

          <div className="relative w-32 h-32 rounded-[2rem] bg-white/15 backdrop-blur-xl flex items-center justify-center shadow-2xl mb-6 border border-white/30 animate-onb-splash-logo overflow-hidden">
            <ShieldCheck className="w-16 h-16 text-white drop-shadow-2xl" strokeWidth={2.2} />
            {/* Shine sweep */}
            <div className="absolute inset-0 pointer-events-none">
              <div className="absolute top-0 h-full w-1/3 bg-gradient-to-r from-transparent via-white/40 to-transparent animate-onb-shine" />
            </div>
          </div>

          <h1 className="text-4xl font-bold text-white tracking-tight drop-shadow-lg animate-fade-in" style={{ animationDelay: "0.3s", animationFillMode: "both" }}>
            HalalCheck AI
          </h1>
          <div className="mt-4 flex items-center gap-2 text-white/85 text-sm animate-fade-in" style={{ animationDelay: "0.6s", animationFillMode: "both" }}>
            <Sparkles className="w-4 h-4" />
            <span>AI-Powered Halal Intelligence</span>
          </div>
          <div className="mt-10 w-40 h-1 bg-white/20 rounded-full overflow-hidden">
            <div
              className="h-full bg-white rounded-full animate-onb-progress"
              style={{ animationDuration: `${SPLASH_MS}ms` }}
            />
          </div>
        </div>
      </div>
    );
  }



  // ---- Language step ----
  if (step === "lang") {
    return (
      <div className="min-h-[100dvh] bg-gradient-to-br from-emerald-50 via-background to-teal-50 dark:from-emerald-950/40 dark:via-background dark:to-teal-950/40 flex flex-col items-center justify-center p-6 animate-fade-in">
        <div className="w-full max-w-md">
          <div className="text-center mb-10">
            <div className="text-6xl mb-4 animate-scale-in">🕌</div>
            <h1 className="text-3xl font-bold bg-gradient-to-r from-emerald-600 to-teal-600 bg-clip-text text-transparent">
              HalalCheck AI
            </h1>
            <p className="text-muted-foreground mt-3 text-sm">
              {lang === "ar" ? "اختر لغة التطبيق" : lang === "fr" ? "Choisissez la langue de l’application" : "Choose your app language"}
            </p>
          </div>

          <div className="space-y-3">
            {LANG_OPTIONS.map((opt) => (
              <button
                key={opt.code}
                onClick={() => setLang(opt.code)}
                className={cn(
                  "w-full flex items-center gap-4 p-4 rounded-2xl border-2 transition-all hover-scale text-start",
                  lang === opt.code
                    ? "border-primary bg-primary/10 shadow-lg"
                    : "border-border bg-card hover:border-primary/40"
                )}
              >
                <span className="text-3xl">{opt.flag}</span>
                <div className="flex-1">
                  <div className="font-bold text-lg">{opt.native}</div>
                  <div className="text-xs text-muted-foreground">{opt.english}</div>
                </div>
                {lang === opt.code && (
                  <div className="w-7 h-7 rounded-full bg-primary text-primary-foreground flex items-center justify-center animate-scale-in">
                    <Check className="w-4 h-4" />
                  </div>
                )}
              </button>
            ))}
          </div>

          <Button
            onClick={() => setStep("slides")}
            className="w-full mt-8 h-14 text-base font-semibold rounded-2xl bg-gradient-to-r from-emerald-500 to-teal-600 hover:opacity-90"
            size="lg"
          >
            {lang === "ar" ? "متابعة" : lang === "fr" ? "Continuer" : "Continue"}
            <ChevronRight className="w-5 h-5 ms-1 rtl:rotate-180" />
          </Button>
        </div>
      </div>
    );
  }

  // ---- Value / Demo step ----
  if (step === "value") {
    const items: { icon: React.ComponentType<{ className?: string }>; t: LocalizedText; d: LocalizedText }[] = [
      { icon: CloudUpload, t: { ar: "مزامنة سحابية آمنة", fr: "Synchronisation cloud", en: "Secure cloud sync" }, d: { ar: "بياناتك محفوظة عبر كل أجهزتك.", fr: "Vos données sur tous vos appareils.", en: "Your data across all your devices." } },
      { icon: Trophy, t: { ar: "إنجازات ومكافآت", fr: "Succès & récompenses", en: "Achievements & rewards" }, d: { ar: "احتفظ بتقدمك وشاراتك.", fr: "Conservez vos progrès et badges.", en: "Keep your progress and badges." } },
      { icon: ScanLine, t: { ar: "سجل فحص كامل", fr: "Historique complet", en: "Full scan history" }, d: { ar: "راجع كل ما فحصته سابقاً.", fr: "Consultez tous vos scans passés.", en: "Review every past scan." } },
      { icon: Crown, t: { ar: "ميزات Premium", fr: "Fonctionnalités Premium", en: "Premium features" }, d: { ar: "فحوصات غير محدودة و AI أسرع.", fr: "Scans illimités & IA rapide.", en: "Unlimited scans & faster AI." } },
    ];
    return (
      <div className="min-h-[100dvh] bg-background flex flex-col p-6 animate-fade-in">
        <div className="flex-1 max-w-md mx-auto w-full flex flex-col justify-center">
          <div className="text-center mb-8">
            <div className="w-20 h-20 mx-auto rounded-3xl bg-gradient-to-br from-emerald-500 to-teal-600 flex items-center justify-center shadow-xl mb-4 animate-scale-in">
              <Sparkles className="w-10 h-10 text-white" />
            </div>
            <h2 className="text-2xl font-bold mb-2">
              {lang === "ar" ? "احصل على أقصى استفادة" : lang === "fr" ? "Profitez au maximum" : "Get the most out of it"}
            </h2>
            <p className="text-muted-foreground text-sm">
              {lang === "ar" ? "أنشئ حساباً مجانياً لحفظ تقدمك، أو جرّب التطبيق فوراً." : lang === "fr" ? "Créez un compte gratuit ou essayez tout de suite." : "Create a free account, or try the app right now."}
            </p>
          </div>

          <div className="space-y-3 mb-8">
            {items.map((it, i) => {
              const IIcon = it.icon;
              return (
                <div key={i} className="flex items-start gap-3 p-4 rounded-2xl border border-border bg-card">
                  <div className="w-10 h-10 rounded-xl bg-primary/10 text-primary flex items-center justify-center shrink-0">
                    <IIcon className="w-5 h-5" />
                  </div>
                  <div>
                    <div className="font-semibold text-sm">{it.t[lang]}</div>
                    <div className="text-xs text-muted-foreground mt-0.5">{it.d[lang]}</div>
                  </div>
                </div>
              );
            })}
          </div>

          <Button
            onClick={finish}
            size="lg"
            className="h-14 text-base font-semibold rounded-2xl bg-gradient-to-r from-emerald-500 to-teal-600 hover:opacity-90"
          >
            {lang === "ar" ? "إنشاء حساب مجاني 🚀" : lang === "fr" ? "Créer un compte gratuit 🚀" : "Create free account 🚀"}
          </Button>
          <Button
            onClick={tryDemo}
            variant="ghost"
            size="lg"
            className="h-12 mt-2 text-sm font-medium rounded-2xl"
          >
            <Play className="w-4 h-4 me-2" />
            {lang === "ar" ? "جرّب فحصاً تجريبياً أولاً" : lang === "fr" ? "Essayer un scan démo d'abord" : "Try a demo scan first"}
          </Button>
        </div>
      </div>
    );
  }

  // ---- Slides ----
  const slide = SLIDES[slideIdx];
  const Icon = slide.icon;
  const isLast = slideIdx === SLIDES.length - 1;
  const isRTL = lang === "ar" || lang === "ur" || lang === "fa" || lang === "he";

  const next = () => (isLast ? setStep("value") : setSlideIdx((i) => i + 1));
  const prev = () => setSlideIdx((i) => Math.max(0, i - 1));

  const progressPct = ((slideIdx + 1) / SLIDES.length) * 100;

  return (
    <div className="min-h-[100dvh] bg-background flex flex-col p-6 animate-fade-in">
      {/* Top bar: progress + skip */}
      <div className="flex items-center gap-4 mb-2">
        <div className="flex-1 h-1.5 bg-muted rounded-full overflow-hidden">
          <div
            className="h-full bg-gradient-to-r from-emerald-500 to-teal-600 rounded-full transition-all duration-500 ease-out"
            style={{ width: `${progressPct}%` }}
          />
        </div>
        <button
          onClick={finish}
          className="text-sm text-muted-foreground hover:text-foreground px-3 py-1 rounded-lg transition-colors shrink-0"
        >
          {lang === "ar" ? "تخطي" : lang === "fr" ? "Passer" : "Skip"}
        </button>
      </div>
      <div className="text-xs text-muted-foreground mb-4">
        {slideIdx + 1} / {SLIDES.length}
      </div>

      {/* Content */}
      <div className="flex-1 flex flex-col items-center justify-center max-w-md mx-auto w-full">
        <div
          key={`icon-${slideIdx}`}
          className={cn(
            "relative w-40 h-40 rounded-[2rem] bg-gradient-to-br flex items-center justify-center shadow-2xl mb-10 animate-onb-icon-pop overflow-hidden",
            slide.gradient
          )}
        >
          <Icon className="w-20 h-20 text-white drop-shadow-lg" />
          {/* Shine overlay */}
          <div className="absolute inset-0 pointer-events-none">
            <div className="absolute top-0 h-full w-1/3 bg-gradient-to-r from-transparent via-white/25 to-transparent animate-onb-shine" />
          </div>
          {/* Soft halo */}
          <div className="absolute -inset-4 rounded-[2.5rem] bg-white/10 blur-2xl -z-10" />
        </div>

        <div key={`t-${slideIdx}`} className="text-center animate-onb-slide-in">
          <div className="text-4xl mb-3">{slide.emoji}</div>
          <h2 className="text-2xl font-bold mb-4">{slide.title[lang] ?? slide.title.en}</h2>
          <p className="text-muted-foreground text-base leading-relaxed px-2">
            {slide.desc[lang] ?? slide.desc.en}
          </p>
        </div>
      </div>

      {/* Progress dots */}
      <div className="flex justify-center gap-2 mb-6">
        {SLIDES.map((_, i) => (
          <button
            key={i}
            onClick={() => setSlideIdx(i)}
            aria-label={`Slide ${i + 1}`}
            className={cn(
              "h-2 rounded-full transition-all duration-500 ease-out",
              i === slideIdx
                ? "w-8 bg-gradient-to-r from-emerald-500 to-teal-600"
                : i < slideIdx
                ? "w-2 bg-primary/60"
                : "w-2 bg-muted"
            )}
          />
        ))}
      </div>

      {/* Nav buttons */}
      <div className="flex gap-3 max-w-md w-full mx-auto">
        {slideIdx > 0 && (
          <Button
            onClick={prev}
            variant="outline"
            size="lg"
            className="h-14 rounded-2xl px-5 transition-transform active:scale-95"
            aria-label="Previous"
          >
            {isRTL ? <ChevronRight className="w-5 h-5" /> : <ChevronLeft className="w-5 h-5" />}
          </Button>
        )}
        <Button
          onClick={next}
          size="lg"
          className="flex-1 h-14 text-base font-semibold rounded-2xl bg-gradient-to-r from-emerald-500 to-teal-600 hover:opacity-90 transition-transform active:scale-[0.98] shadow-lg shadow-emerald-500/20"
        >
          {isLast
            ? (lang === "ar" ? "ابدأ الآن 🚀" : lang === "fr" ? "Commencer 🚀" : "Get Started 🚀")
            : (lang === "ar" ? "التالي" : lang === "fr" ? "Suivant" : "Next")}
          {!isLast && (isRTL ? <ChevronLeft className="w-5 h-5 ms-1" /> : <ChevronRight className="w-5 h-5 ms-1" />)}
        </Button>
      </div>
    </div>
  );
};


export default Onboarding;
export { ONBOARD_KEY };
