import { Shield, Camera, Search, CheckCircle2, ArrowDown, Sparkles, Users, ScanLine } from "lucide-react";
import { useLanguage } from "@/contexts/LanguageContext";

const HeroSection = () => {
  const { t, lang } = useLanguage();

  const steps = [
    { icon: Camera, label: t("heroStep1") },
    { icon: Search, label: t("heroStep2") },
    { icon: CheckCircle2, label: t("heroStep3") },
  ];

  const content = {
    ar: {
      badge: "🔬 فحص ذكي بالذكاء الاصطناعي",
      title: "اعرف ما تأكله في ثوانٍ",
      subtitle: "صوّر المنتج → نحلّل المكونات → نخبرك إن كان حلالاً أم لا",
      cta: "ابدأ الفحص الآن ↓",
      trust: "يستخدمه آلاف المسلمين يومياً",
      free: "مجاني 100%",
      fast: "نتيجة في 3 ثوانٍ",
    },
    fr: {
      badge: "🔬 Analyse intelligente par IA",
      title: "Sachez ce que vous mangez en secondes",
      subtitle: "Photographiez → Nous analysons → Résultat halal instantané",
      cta: "Commencer l'analyse ↓",
      trust: "Utilisé par des milliers de musulmans",
      free: "100% gratuit",
      fast: "Résultat en 3 sec",
    },
    en: {
      badge: "🔬 Smart AI-Powered Analysis",
      title: "Know what you eat in seconds",
      subtitle: "Photograph → We analyze → Instant halal result",
      cta: "Start Scanning ↓",
      trust: "Used by thousands of Muslims daily",
      free: "100% Free",
      fast: "Result in 3 sec",
    },
  };

  const c = content[lang];

  return (
    <div className="rounded-2xl bg-gradient-to-br from-primary/10 via-primary/5 to-transparent border border-primary/20 p-6 text-center animate-fade-up space-y-5">
      {/* Badge */}
      <span className="inline-block text-sm font-semibold text-primary bg-primary/10 px-4 py-1.5 rounded-full">
        {c.badge}
      </span>

      {/* Icon */}
      <div className="w-20 h-20 rounded-2xl bg-primary/15 flex items-center justify-center mx-auto">
        <Shield className="w-10 h-10 text-primary" />
      </div>

      {/* Title */}
      <div>
        <h1 className="text-2xl font-bold text-foreground mb-2">{c.title}</h1>
        <p className="text-base text-muted-foreground leading-relaxed">{c.subtitle}</p>
      </div>

      {/* Steps */}
      <div className="flex items-center justify-center gap-3 flex-wrap">
        {steps.map((step, i) => (
          <div key={i} className="flex items-center gap-2">
            <div className="w-11 h-11 rounded-xl bg-primary/10 flex items-center justify-center">
              <step.icon className="w-5 h-5 text-primary" />
            </div>
            <span className="text-sm text-muted-foreground font-medium">{step.label}</span>
            {i < steps.length - 1 && (
              <span className="text-muted-foreground/40 text-sm mx-1">→</span>
            )}
          </div>
        ))}
      </div>

      {/* Trust badges */}
      <div className="flex items-center justify-center gap-4 flex-wrap">
        <span className="text-sm text-safe font-semibold flex items-center gap-1.5">
          <Sparkles className="w-4 h-4" /> {c.free}
        </span>
        <span className="text-muted-foreground/30">•</span>
        <span className="text-sm text-primary font-semibold flex items-center gap-1.5">
          <ScanLine className="w-4 h-4" /> {c.fast}
        </span>
        <span className="text-muted-foreground/30">•</span>
        <span className="text-sm text-muted-foreground font-semibold flex items-center gap-1.5">
          <Users className="w-4 h-4" /> {c.trust}
        </span>
      </div>

      {/* CTA Arrow */}
      <div className="pt-2">
        <ArrowDown className="w-6 h-6 text-primary/50 mx-auto animate-bounce" />
      </div>
    </div>
  );
};

export default HeroSection;
