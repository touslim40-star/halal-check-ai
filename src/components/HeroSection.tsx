import { Camera, ScanLine, ArrowUpRight, ShieldCheck, Sparkles, TextCursorInput } from "lucide-react";
import { useLanguage } from "@/contexts/LanguageContext";

const copy = {
  ar: { badge: "تسوّق بوعي. اختر بثقة.", title: "قبل أن تشتريه،", accent: "اعرف ما بداخله.", subtitle: "وجّه الكاميرا إلى المكونات. اكتشف ما هو حلال، وما يحتاج إلى تحقق — مع الأسباب، لا مجرد حكم.", scan: "افحص منتجك الآن", manual: "أدخل المكونات نصيًا", note: "صورة أو باركود · لا تحتاج خبرة", label: "من المكونات إلى قرار أوضح", ingredient: "قائمة المكونات", sample: "سكر · كاكاو · E471", caution: "المصدر يحتاج إلى تحقق", demo: "مثال توضيحي، وليس نتيجة فحص", trust: "أسباب واضحة", confidence: "مستوى ثقة", step: "صوّر. افهم. اختر." },
  fr: { badge: "Achetez en conscience. Choisissez avec confiance.", title: "Avant de l’acheter,", accent: "sachez ce qu’il contient.", subtitle: "Photographiez les ingrédients. Découvrez ce qui est halal et ce qui doit être vérifié, avec des explications claires.", scan: "Scanner mon produit", manual: "Saisir les ingrédients", note: "Photo ou code-barres · Simple à utiliser", label: "Des ingrédients à un choix éclairé", ingredient: "Liste des ingrédients", sample: "Sucre · Cacao · E471", caution: "Origine à vérifier", demo: "Illustration, pas un résultat d’analyse", trust: "Raisons claires", confidence: "Niveau de confiance", step: "Scannez. Comprenez. Choisissez." },
  en: { badge: "Shop mindfully. Choose with confidence.", title: "Before you buy it,", accent: "know what’s inside.", subtitle: "Point your camera at the ingredients. Discover what is halal and what needs verification, with clear reasons behind the result.", scan: "Scan my product", manual: "Type the ingredients", note: "Photo or barcode · No expertise needed", label: "From ingredients to an informed choice", ingredient: "Ingredient list", sample: "Sugar · Cocoa · E471", caution: "Origin needs verification", demo: "Illustration, not a scan result", trust: "Clear reasons", confidence: "Confidence level", step: "Scan. Understand. Choose." },
};

const HeroSection = ({ onScan, onManual }: { onScan: () => void; onManual: () => void }) => {
  const { lang } = useLanguage();
  const c = copy[lang];
  return (
    <section className="home-intro relative overflow-hidden rounded-[2rem] border border-primary/15 bg-card/80 shadow-xl shadow-primary/5">
      <div aria-hidden="true" className="home-intro-glow" />
      <div className="relative grid items-center gap-8 p-6 sm:p-9 md:grid-cols-[1.2fr_1fr] md:p-12">
        <div className="space-y-5 text-start">
          <span className="inline-flex items-center gap-2 rounded-full border border-primary/20 bg-primary/5 px-3 py-1.5 text-xs font-semibold text-primary"><Sparkles className="h-3.5 w-3.5" />{c.badge}</span>
          <h1 className="text-4xl font-bold leading-[1.3] tracking-tight text-foreground sm:text-5xl">{c.title}<span className="block text-primary">{c.accent}</span></h1>
          <p className="max-w-md text-base leading-relaxed text-muted-foreground">{c.subtitle}</p>
          <div className="space-y-3 pt-1">
            <button onClick={onScan} className="flex min-h-14 w-full items-center justify-center gap-3 rounded-2xl bg-primary px-6 py-4 text-lg font-bold text-primary-foreground shadow-lg shadow-primary/20 transition-transform hover:scale-[1.02] active:scale-[0.98] sm:w-auto"><Camera className="h-5 w-5" />{c.scan}<ArrowUpRight className="h-5 w-5" /></button>
            <p className="text-xs text-muted-foreground">{c.note}</p>
            <button onClick={onManual} className="inline-flex min-h-10 items-center gap-2 text-sm font-semibold text-primary underline-offset-4 hover:underline"><TextCursorInput className="h-4 w-4" />{c.manual}</button>
          </div>
          <div className="flex flex-wrap gap-4 border-t border-border/60 pt-4 text-xs font-medium text-muted-foreground"><span className="flex items-center gap-1.5"><ShieldCheck className="h-4 w-4 text-primary" />{c.trust}</span><span className="flex items-center gap-1.5"><ScanLine className="h-4 w-4 text-primary" />{c.confidence}</span></div>
        </div>
        <div className="relative mx-auto w-full max-w-xs" aria-label={c.label}>
          <div className="home-scan-demo relative flex min-h-64 flex-col items-center justify-center overflow-hidden rounded-[2rem] border border-primary/20 bg-secondary/40 p-8">
            <div aria-hidden="true" className="home-demo-grid absolute inset-0" />
            <div className="home-product relative w-36 rounded-2xl border border-primary/20 bg-card p-4 shadow-xl shadow-primary/10">
              <div className="mx-auto mb-3 h-2 w-12 rounded-full bg-primary/20" />
              <div className="flex h-16 items-center justify-center rounded-xl bg-primary/10"><ScanLine className="h-9 w-9 text-primary" /></div>
              <p className="mt-3 text-center text-xs font-bold text-foreground">{c.ingredient}</p><p className="mt-2 text-center text-[10px] text-muted-foreground">{c.sample}</p>
              <div aria-hidden="true" className="mt-3 flex h-5 justify-center gap-1">{Array.from({ length: 16 }, (_, i) => <span key={i} className="bg-foreground/60" style={{ width: i % 3 === 0 ? 3 : 1 }} />)}</div>
            </div>
            <div aria-hidden="true" className="home-laser" />
            <div className="relative mt-5 flex items-center gap-2 rounded-full border border-suspicious/25 bg-card px-3 py-2 text-[11px] font-medium text-foreground"><span className="h-2 w-2 rounded-full bg-suspicious" /> E471 · {c.caution}</div>
          </div>
          <p className="mt-3 text-center text-[10px] text-muted-foreground">{c.demo}</p>
        </div>
      </div>
      <div className="relative border-t border-border/60 bg-primary/5 py-3 text-center text-xs font-medium tracking-wide text-primary">{c.step}</div>
    </section>
  );
};
export default HeroSection;
