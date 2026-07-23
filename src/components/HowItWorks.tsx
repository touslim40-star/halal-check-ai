import { Camera, Sparkles, ShieldCheck } from "lucide-react";
import { useLanguage } from "@/contexts/LanguageContext";

const HowItWorks = () => {
  const { lang } = useLanguage();
  const isAr = lang === "ar";
  const isFr = lang === "fr";

  const title = isAr ? "كيف يعمل؟" : isFr ? "Comment ça marche ?" : "How it works";
  const subtitle = isAr
    ? "ثلاث خطوات فقط للحصول على حكم فوري"
    : isFr
    ? "Trois étapes pour un verdict instantané"
    : "Three steps to an instant verdict";

  const steps = [
    {
      icon: Camera,
      t: isAr ? "صوّر أو ارفع" : isFr ? "Scannez ou importez" : "Scan or upload",
      d: isAr
        ? "التقط صورة المكوّنات، أو امسح الباركود، أو ابحث بالاسم."
        : isFr
        ? "Prenez une photo, scannez un code-barres ou recherchez par nom."
        : "Snap the ingredients, scan a barcode, or search by name.",
    },
    {
      icon: Sparkles,
      t: isAr ? "تحليل بالذكاء الاصطناعي" : isFr ? "Analyse par IA" : "AI analysis",
      d: isAr
        ? "يفكّك المكوّنات ورموز E ويكتشف الشحوم والكحول والجيلاتين."
        : isFr
        ? "Décompose les ingrédients, codes E, graisses, alcool et gélatine."
        : "Breaks down ingredients, E-codes, fats, alcohol and gelatin.",
    },
    {
      icon: ShieldCheck,
      t: isAr ? "نتيجة فورية" : isFr ? "Verdict instantané" : "Instant verdict",
      d: isAr
        ? "حلال / مشبوه / حرام مع نسبة ثقة وبدائل مقترحة."
        : isFr
        ? "Halal / douteux / haram avec score de confiance et alternatives."
        : "Halal / doubtful / haram with a confidence score and alternatives.",
    },
  ];

  return (
    <section className="mt-8">
      <div className="text-center mb-5">
        <h2 className="text-xl font-extrabold text-foreground">{title}</h2>
        <p className="text-xs text-muted-foreground mt-1">{subtitle}</p>
      </div>
      <ol className="relative space-y-3">
        <div className="absolute top-0 bottom-0 start-7 w-px bg-gradient-to-b from-primary/40 via-primary/20 to-transparent" />
        {steps.map((s, i) => (
          <li
            key={i}
            className="relative flex gap-3 rounded-2xl border border-border/60 bg-card/70 backdrop-blur p-4 shadow-sm hover:shadow-md transition animate-fade-in"
            style={{ animationDelay: `${i * 80}ms` }}
          >
            <div className="relative shrink-0">
              <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-primary to-emerald-600 text-primary-foreground flex items-center justify-center shadow-lg">
                <s.icon className="w-6 h-6" />
              </div>
              <span className="absolute -top-1 -end-1 w-6 h-6 rounded-full bg-background border-2 border-primary text-primary text-xs font-black flex items-center justify-center">
                {i + 1}
              </span>
            </div>
            <div className="flex-1 min-w-0">
              <h3 className="font-bold text-sm text-foreground">{s.t}</h3>
              <p className="text-xs text-muted-foreground mt-1 leading-relaxed">{s.d}</p>
            </div>
          </li>
        ))}
      </ol>
    </section>
  );
};

export default HowItWorks;
