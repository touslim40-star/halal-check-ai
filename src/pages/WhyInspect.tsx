import { useLanguage } from "@/contexts/LanguageContext";
import AppHeader from "@/components/AppHeader";
import { ShieldCheck, Eye, Heart, AlertTriangle, Lightbulb } from "lucide-react";

const WhyInspect = () => {
  const { t } = useLanguage();

  const reasons = [
    { icon: AlertTriangle, title: t("whyReason1Title"), desc: t("whyReason1Desc"), color: "text-harmful", bg: "bg-harmful/8 border-harmful/20" },
    { icon: Eye, title: t("whyReason2Title"), desc: t("whyReason2Desc"), color: "text-suspicious", bg: "bg-suspicious/8 border-suspicious/20" },
    { icon: Heart, title: t("whyReason3Title"), desc: t("whyReason3Desc"), color: "text-safe", bg: "bg-safe/8 border-safe/20" },
    { icon: Lightbulb, title: t("whyReason4Title"), desc: t("whyReason4Desc"), color: "text-primary", bg: "bg-primary/8 border-primary/20" },
  ];

  return (
    <div className="min-h-screen bg-background transition-colors">
      <AppHeader />
      <main className="container max-w-lg pb-20 pt-6 space-y-5">
        <div className="text-center">
          <div className="w-14 h-14 rounded-2xl bg-primary/15 flex items-center justify-center mx-auto mb-3">
            <ShieldCheck className="w-7 h-7 text-primary" />
          </div>
          <h2 className="text-xl font-bold text-foreground">{t("whyTitle")}</h2>
          <p className="text-sm text-muted-foreground mt-1">{t("whySubtitle")}</p>
        </div>

        {reasons.map((r, i) => (
          <div key={i} className={`rounded-2xl border p-4 ${r.bg} animate-fade-up`} style={{ animationDelay: `${i * 0.1}s` }}>
            <div className="flex items-center gap-2 mb-2">
              <r.icon className={`w-5 h-5 ${r.color}`} />
              <h3 className={`font-bold text-sm ${r.color}`}>{r.title}</h3>
            </div>
            <p className="text-sm text-muted-foreground leading-relaxed">{r.desc}</p>
          </div>
        ))}
      </main>
    </div>
  );
};

export default WhyInspect;
