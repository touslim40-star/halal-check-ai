import {
  ArrowUpRight,
  BadgeCheck,
  Camera,
  Globe2,
  ScanBarcode,
  ScanLine,
  ShieldCheck,
  Sparkles,
  TextCursorInput,
} from "lucide-react";
import { useLanguage } from "@/contexts/LanguageContext";

const copy = {
  ar: {
    eyebrow: "قبل أن تشتريه… اكتشف ما تخفيه قائمة المكونات",
    title: "لا تحكم على المنتج من غلافه…",
    accent: "اكتشف مكوّناته أولًا.",
    body: "صوّر الواجهة وقائمة المكونات، ودع الذكاء الاصطناعي يقرأ التفاصيل ويقارن المعلومات ويشرح لك ما يحتاج إلى تحقق — بلا تخمين أو أحكام نهائية.",
    scan: "افحص منتجك الآن",
    advanced: "الوضع المتقدم · 3 صور",
    manual: "أدخل المكونات يدويًا",
    barcode: "باركود",
    photo: "صورة ذكية",
    evidence: "مصادر وأسباب واضحة",
    confidence: "مستوى ثقة مفسّر",
    globe: "عربي · Français · English",
    visualLabel: "عرض ثلاثي الأبعاد توضيحي لعملية فحص منتج",
    package: "فحص المكونات",
    packageSub: "تحليل متعدد المصادر",
    sample: "سكر · كاكاو · E471",
    status: "يحتاج إلى تحقق",
    statusSub: "نعرض المعلومة بدل التخمين",
    scanTag: "AI SCAN",
    demo: "واجهة توضيحية — ليست نتيجة فحص حقيقية",
    footer: "افحص. افهم الدليل. اختر بوعي.",
  },
  fr: {
    eyebrow: "Avant d’acheter, découvrez ce que révèle la liste des ingrédients",
    title: "Ne vous fiez pas seulement à l’emballage…",
    accent: "examinez les ingrédients.",
    body: "Photographiez la face avant et la liste des ingrédients. L’IA lit les détails, compare les informations et signale ce qui doit être vérifié — sans supposition.",
    scan: "Analyser le produit",
    advanced: "Mode avancé · 3 photos",
    manual: "Saisir les ingrédients",
    barcode: "Code-barres",
    photo: "Photo intelligente",
    evidence: "Sources et explications",
    confidence: "Niveau de confiance expliqué",
    globe: "العربية · Français · English",
    visualLabel: "Illustration tridimensionnelle du contrôle d’un produit",
    package: "Analyse des ingrédients",
    packageSub: "Vérification multi-sources",
    sample: "Sucre · Cacao · E471",
    status: "À vérifier",
    statusSub: "Des informations, pas des suppositions",
    scanTag: "AI SCAN",
    demo: "Illustration de l’interface — pas un vrai résultat",
    footer: "Scannez. Comprenez les preuves. Choisissez.",
  },
  en: {
    eyebrow: "Before you buy it, discover what the ingredient label says",
    title: "The front of the pack is not the whole story…",
    accent: "check what is inside.",
    body: "Photograph the package and ingredient list. AI reads the details, compares available information, and flags what still needs checking — without guessing.",
    scan: "Scan your product",
    advanced: "Advanced mode · 3 photos",
    manual: "Enter ingredients",
    barcode: "Barcode",
    photo: "Smart photo scan",
    evidence: "Clear sources and reasons",
    confidence: "Explained confidence level",
    globe: "العربية · Français · English",
    visualLabel: "Three-dimensional illustration of a product scan",
    package: "Ingredient scan",
    packageSub: "Multi-source analysis",
    sample: "Sugar · Cocoa · E471",
    status: "Needs verification",
    statusSub: "Evidence, not guesswork",
    scanTag: "AI SCAN",
    demo: "Interface illustration — not a real scan result",
    footer: "Scan. Understand the evidence. Choose.",
  },
};

type HeroSectionProps = {
  onScan: () => void;
  onAdvanced: () => void;
  onManual: () => void;
  onBarcode?: () => void;
};

const HeroSection = ({ onScan, onAdvanced, onManual, onBarcode }: HeroSectionProps) => {
  const { lang } = useLanguage();
  const c = copy[lang] ?? copy.en;

  return (
    <section className="hc-hero3d relative isolate overflow-hidden rounded-[2rem] border border-primary/20 shadow-2xl shadow-primary/10">
      <div aria-hidden="true" className="hc-hero3d-glow hc-hero3d-glow-a" />
      <div aria-hidden="true" className="hc-hero3d-glow hc-hero3d-glow-b" />
      <div aria-hidden="true" className="hc-hero3d-grid" />

      <div className="relative z-10 grid items-center gap-8 px-5 py-8 sm:px-9 sm:py-10 lg:grid-cols-[1.05fr_.95fr] lg:gap-5 lg:px-12 lg:py-12">
        <div className="order-2 space-y-5 text-start lg:order-1">
          <div className="inline-flex items-center gap-2 rounded-full border border-primary/25 bg-primary/10 px-3.5 py-2 text-xs font-bold text-primary backdrop-blur">
            <Sparkles className="h-4 w-4" />
            {c.eyebrow}
          </div>

          <div className="space-y-1">
            <h1 className="text-4xl font-black leading-[1.28] tracking-tight text-foreground sm:text-5xl xl:text-[3.6rem]">
              {c.title}
              <span className="block bg-gradient-to-l from-primary via-emerald-500 to-cyan-500 bg-clip-text text-transparent">
                {c.accent}
              </span>
            </h1>
          </div>

          <p className="max-w-xl text-sm leading-8 text-muted-foreground sm:text-base">
            {c.body}
          </p>

          <div className="flex flex-col gap-3 pt-1 sm:flex-row sm:flex-wrap">
            <button
              type="button"
              onClick={onScan}
              className="hc-hero3d-primary inline-flex min-h-14 items-center justify-center gap-3 rounded-2xl px-6 py-4 text-base font-extrabold text-primary-foreground transition duration-300 hover:-translate-y-1 active:translate-y-0"
            >
              <Camera className="h-5 w-5" />
              {c.scan}
              <ArrowUpRight className="h-5 w-5" />
            </button>
            <button
              type="button"
              onClick={onAdvanced}
              className="inline-flex min-h-14 items-center justify-center gap-2 rounded-2xl border border-primary/30 bg-primary/10 px-5 py-4 text-sm font-extrabold text-primary backdrop-blur transition hover:-translate-y-1 hover:bg-primary/15 active:translate-y-0"
            >
              <Sparkles className="h-4 w-4" />
              {c.advanced}
            </button>
            <button
              type="button"
              onClick={onManual}
              className="inline-flex min-h-14 items-center justify-center gap-2 rounded-2xl border border-border/80 bg-card/70 px-5 py-4 text-sm font-bold text-foreground backdrop-blur transition hover:border-primary/40 hover:bg-primary/5"
            >
              <TextCursorInput className="h-4 w-4 text-primary" />
              {c.manual}
            </button>
          </div>

          <div className="grid grid-cols-2 gap-2 border-t border-border/60 pt-5 sm:max-w-lg">
            <div className="flex items-center gap-2 rounded-xl bg-card/50 p-3">
              <ShieldCheck className="h-5 w-5 shrink-0 text-primary" />
              <span className="text-xs font-semibold leading-5 text-muted-foreground">{c.evidence}</span>
            </div>
            <div className="flex items-center gap-2 rounded-xl bg-card/50 p-3">
              <BadgeCheck className="h-5 w-5 shrink-0 text-primary" />
              <span className="text-xs font-semibold leading-5 text-muted-foreground">{c.confidence}</span>
            </div>
          </div>

          <div className="flex items-center gap-2 text-[11px] font-medium text-muted-foreground">
            <Globe2 className="h-4 w-4 text-primary" />
            {c.globe}
          </div>
        </div>

        <div className="order-1 mx-auto w-full max-w-[430px] lg:order-2">
          <div className="hc-3d-stage" role="img" aria-label={c.visualLabel}>
            <div aria-hidden="true" className="hc-3d-orbit hc-3d-orbit-one" />
            <div aria-hidden="true" className="hc-3d-orbit hc-3d-orbit-two" />
            <div aria-hidden="true" className="hc-3d-scanner-halo"><span /><span /><i /></div>
            <div aria-hidden="true" className="hc-3d-focus-frame" />
            <div aria-hidden="true" className="hc-3d-pedestal" />

            <div className="hc-3d-product-wrap">
              <div className="hc-3d-product">
                <div className="hc-3d-product-side" />
                <div className="hc-3d-product-front">
                  <div className="flex items-center justify-between">
                    <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-white/15 ring-1 ring-white/20">
                      <ShieldCheck className="h-5 w-5 text-emerald-200" />
                    </div>
                    <span className="rounded-full border border-white/20 bg-white/10 px-2.5 py-1 text-[9px] font-black tracking-[.18em] text-emerald-100">
                      HALALCHECK
                    </span>
                  </div>
                  <div className="mt-8 text-center">
                    <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-[1.6rem] border border-emerald-200/25 bg-gradient-to-br from-emerald-300/20 to-cyan-300/10 shadow-[0_0_45px_rgba(52,211,153,.2)]">
                      <ScanLine className="h-11 w-11 text-emerald-100" />
                    </div>
                    <p className="mt-5 text-lg font-black text-white">{c.package}</p>
                    <p className="mt-1 text-[10px] font-medium tracking-wide text-emerald-100/65">{c.packageSub}</p>
                  </div>
                  <div className="mt-7 rounded-xl border border-white/15 bg-black/20 px-3 py-3">
                    <div className="mb-2 flex items-center justify-between text-[9px] text-emerald-50/70">
                      <span>{c.sample}</span>
                      <ScanBarcode className="h-3.5 w-3.5" />
                    </div>
                    <div aria-hidden="true" className="hc-3d-barcode">
                      {Array.from({ length: 29 }, (_, i) => (
                        <span key={i} style={{ width: i % 4 === 0 ? 3 : i % 3 === 0 ? 2 : 1 }} />
                      ))}
                    </div>
                  </div>
                </div>
                <div className="hc-3d-product-top" />
              </div>
            </div>

            <div aria-hidden="true" className="hc-3d-scan-beam" />

            <div className="hc-3d-float-card hc-3d-float-top">
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-500/15 text-emerald-500">
                <ScanLine className="h-4 w-4" />
              </span>
              <span>
                <strong className="block text-[11px] text-foreground">{c.scanTag}</strong>
                <small className="text-[9px] text-muted-foreground">{c.photo}</small>
              </span>
            </div>

            <div className="hc-3d-float-card hc-3d-float-bottom">
              <span className="hc-3d-status-dot" />
              <span>
                <strong className="block text-[11px] text-foreground">{c.status}</strong>
                <small className="text-[9px] text-muted-foreground">{c.statusSub}</small>
              </span>
            </div>
          </div>
          <p className="mt-1 text-center text-[10px] text-muted-foreground">{c.demo}</p>
        </div>
      </div>

      <div className="relative z-10 flex flex-wrap items-center justify-center gap-x-3 gap-y-2 border-t border-primary/15 bg-primary/5 px-4 py-3 text-center text-xs font-bold text-primary">
        <span>{c.footer}</span>
        <span className="hidden h-1 w-1 rounded-full bg-primary/50 sm:block" />
        <button
          type="button"
          onClick={onBarcode ?? onScan}
          className="inline-flex items-center gap-1.5 rounded-full border border-primary/20 bg-card/70 px-3 py-1.5 transition hover:bg-primary/10"
        >
          <ScanBarcode className="h-3.5 w-3.5" />
          {c.barcode}
        </button>
      </div>
    </section>
  );
};

export default HeroSection;
