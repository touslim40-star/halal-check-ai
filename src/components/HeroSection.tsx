import { Shield, Camera, Search, CheckCircle2, Sparkles, Users, ScanLine, ChevronDown } from "lucide-react";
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
      title: "اعرف ما تأكله",
      titleAccent: "في ثوانٍ",
      subtitle: "صوّر المنتج → نحلّل المكونات → نخبرك إن كان حلالاً أم لا",
      trust: "يستخدمه آلاف المسلمين يومياً",
      free: "مجاني 100%",
      fast: "نتيجة في 3 ثوانٍ",
    },
    fr: {
      badge: "🔬 Analyse intelligente par IA",
      title: "Sachez ce que vous mangez",
      titleAccent: "en secondes",
      subtitle: "Photographiez → Nous analysons → Résultat halal instantané",
      trust: "Utilisé par des milliers de musulmans",
      free: "100% gratuit",
      fast: "Résultat en 3 sec",
    },
    en: {
      badge: "🔬 Smart AI-Powered Analysis",
      title: "Know what you eat",
      titleAccent: "in seconds",
      subtitle: "Photograph → We analyze → Instant halal result",
      trust: "Used by thousands of Muslims daily",
      free: "100% Free",
      fast: "Result in 3 sec",
    },
  };

  const c = content[lang];

  return (
    <section className="relative overflow-hidden rounded-[2rem] border border-primary/25 animate-fade-up">
      {/* Layered premium backdrop */}
      <div className="absolute inset-0 bg-gradient-to-br from-primary/15 via-primary/5 to-transparent" />
      <div className="absolute -top-24 -end-24 w-72 h-72 rounded-full bg-primary/25 blur-3xl animate-float" />
      <div className="absolute -bottom-28 -start-20 w-64 h-64 rounded-full bg-safe/20 blur-3xl animate-float" style={{ animationDelay: "-1.5s" }} />
      <div className="absolute inset-0 lb-holo-grid opacity-30 pointer-events-none" />

      <div className="relative p-7 pt-9 text-center space-y-6">
        {/* Badge */}
        <span className="inline-flex items-center gap-1.5 text-xs font-bold text-primary bg-primary/10 border border-primary/25 px-4 py-1.5 rounded-full backdrop-blur-sm animate-scale-in">
          {c.badge}
        </span>

        {/* Glowing emblem */}
        <div className="relative w-24 h-24 mx-auto">
          <div className="absolute inset-0 rounded-3xl bg-primary/30 blur-xl animate-pulse-soft" />
          <div className="absolute -inset-2 rounded-[1.75rem] border border-primary/30 animate-onb-ring" />
          <div className="relative w-24 h-24 rounded-3xl bg-gradient-to-br from-primary to-emerald-600 shadow-2xl shadow-primary/40 flex items-center justify-center rotate-3 hover:rotate-0 transition-transform duration-500">
            <Shield className="w-12 h-12 text-primary-foreground drop-shadow" />
          </div>
        </div>

        {/* Title */}
        <div className="space-y-2">
          <h1 className="text-3xl font-black text-foreground leading-tight tracking-tight">
            {c.title}
            <span className="block gradient-primary-text">{c.titleAccent}</span>
          </h1>
          <p className="text-sm text-muted-foreground leading-relaxed max-w-xs mx-auto">{c.subtitle}</p>
        </div>

        {/* Steps */}
        <div className="flex items-center justify-center gap-2 flex-wrap">
          {steps.map((step, i) => (
            <div key={i} className="flex items-center gap-2">
              <div className="flex items-center gap-2 rounded-full bg-card/70 border border-border/60 backdrop-blur-sm px-3 py-1.5 shadow-sm">
                <step.icon className="w-4 h-4 text-primary" />
                <span className="text-xs text-foreground font-semibold">{step.label}</span>
              </div>
              {i < steps.length - 1 && <span className="text-primary/40 text-xs">←</span>}
            </div>
          ))}
        </div>

        {/* Trust chips */}
        <div className="flex items-center justify-center gap-3 flex-wrap text-[11px] font-bold">
          <span className="flex items-center gap-1 text-safe bg-safe/10 border border-safe/25 rounded-full px-3 py-1">
            <Sparkles className="w-3.5 h-3.5" /> {c.free}
          </span>
          <span className="flex items-center gap-1 text-primary bg-primary/10 border border-primary/25 rounded-full px-3 py-1">
            <ScanLine className="w-3.5 h-3.5" /> {c.fast}
          </span>
          <span className="flex items-center gap-1 text-muted-foreground bg-muted/60 border border-border/60 rounded-full px-3 py-1">
            <Users className="w-3.5 h-3.5" /> {c.trust}
          </span>
        </div>

        <ChevronDown className="w-5 h-5 text-primary/60 mx-auto animate-bounce" />
      </div>
    </section>
  );
};

export default HeroSection;
