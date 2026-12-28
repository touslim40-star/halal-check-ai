import { useEffect, useState } from "react";
import { ScanLine, Loader2, ShieldCheck } from "lucide-react";
import { useLanguage } from "@/contexts/LanguageContext";

const AnalyzingState = ({ imagePreview, onCancel }: { imagePreview?: string; onCancel: () => void }) => {
  const { t, lang } = useLanguage();
  const [elapsed, setElapsed] = useState(0);
  useEffect(() => { const id = setInterval(() => setElapsed((n) => n + 1), 1000); return () => clearInterval(id); }, []);
  const displayLang = lang === "ar" || lang === "fr" ? lang : "en";
  const c = {
    ar: { detail: "نقرأ المكونات ونراجع مصادرها. المدة تختلف حسب الصورة والاتصال.", slow: "الفحص أخذ وقتًا أطول من المعتاد. يمكنك الانتظار أو الإلغاء وتجربة صورة أوضح.", cancel: "إلغاء الفحص", unit: "ثانية", evidence: "لا نعرض نتيجة قبل اكتمال التحليل" },
    fr: { detail: "Lecture des ingrédients et vérification des sources. La durée dépend de la photo et du réseau.", slow: "L’analyse prend plus de temps que prévu. Patientez ou annulez pour essayer une photo plus nette.", cancel: "Annuler l’analyse", unit: "s", evidence: "Le résultat apparaît après l’analyse complète" },
    en: { detail: "Reading ingredients and checking sources. Timing depends on your photo and connection.", slow: "This is taking longer than usual. Wait, or cancel and try a clearer photo.", cancel: "Cancel scan", unit: "s", evidence: "Results appear only after analysis completes" },
  }[displayLang];
  return (
    <section className="mx-auto max-w-lg rounded-[2rem] border border-primary/15 bg-card/90 p-6 shadow-xl shadow-primary/5 sm:p-8">
      <div className="relative mx-auto flex h-52 w-full items-center justify-center overflow-hidden rounded-2xl border border-primary/20 bg-secondary/40">
        {imagePreview ? <img src={imagePreview} alt="" className="h-full w-full object-contain" /> : <ScanLine className="h-16 w-16 text-primary/50" />}
        <div aria-hidden="true" className="home-laser" />
      </div>
      <div role="status" className="mt-6 space-y-3 text-center"><Loader2 className="mx-auto h-6 w-6 animate-spin text-primary" /><h2 className="text-xl font-bold text-foreground">{t("analyzing")}</h2><p className="text-sm leading-relaxed text-muted-foreground">{elapsed >= 15 ? c.slow : c.detail}</p></div>
      <p className="mt-3 text-center text-xs tabular-nums text-muted-foreground">{elapsed} {c.unit}</p>
      <div aria-hidden="true" className="mt-6 space-y-3 motion-safe:animate-pulse"><div className="h-4 w-3/4 rounded-full bg-muted" /><div className="h-3 rounded-full bg-muted" /><div className="h-3 w-2/3 rounded-full bg-muted" /></div>
      <p className="mt-5 flex items-center justify-center gap-2 text-xs text-muted-foreground"><ShieldCheck className="h-4 w-4 text-primary" />{c.evidence}</p>
      <button onClick={onCancel} className="mt-5 min-h-11 w-full rounded-xl border border-border text-sm font-semibold text-foreground transition-colors hover:bg-muted">{c.cancel}</button>
    </section>
  );
};
export default AnalyzingState;
