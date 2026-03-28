import { Shield, Camera, Search, CheckCircle2 } from "lucide-react";
import { useLanguage } from "@/contexts/LanguageContext";

const HeroSection = () => {
  const { t } = useLanguage();

  const steps = [
    { icon: Camera, label: t("heroStep1") },
    { icon: Search, label: t("heroStep2") },
    { icon: CheckCircle2, label: t("heroStep3") },
  ];

  return (
    <div className="rounded-2xl bg-gradient-to-br from-primary/10 via-primary/5 to-transparent border border-primary/20 p-5 text-center animate-fade-up">
      <div className="w-14 h-14 rounded-2xl bg-primary/15 flex items-center justify-center mx-auto mb-3">
        <Shield className="w-7 h-7 text-primary" />
      </div>
      <h2 className="text-lg font-bold text-foreground mb-1">{t("heroTitle")}</h2>
      <p className="text-sm text-muted-foreground mb-4">{t("heroDesc")}</p>

      <div className="flex items-center justify-center gap-2">
        {steps.map((step, i) => (
          <div key={i} className="flex items-center gap-1.5">
            <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center">
              <step.icon className="w-4 h-4 text-primary" />
            </div>
            <span className="text-xs text-muted-foreground font-medium">{step.label}</span>
            {i < steps.length - 1 && (
              <span className="text-muted-foreground/40 text-xs mx-1">→</span>
            )}
          </div>
        ))}
      </div>
    </div>
  );
};

export default HeroSection;
