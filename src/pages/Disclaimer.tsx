import AppHeader from "@/components/AppHeader";
import { useLanguage } from "@/contexts/LanguageContext";
import { AlertTriangle } from "lucide-react";
import { Helmet } from "react-helmet-async";

const Disclaimer = () => {
  const { lang } = useLanguage();
  const isAr = lang === "ar";
  const isFr = lang === "fr";
  const title = isAr ? "إخلاء المسؤولية" : isFr ? "Avertissement" : "Disclaimer";

  const content = isAr
    ? "تطبيق HalalCheck AI يقدم تحليلاً استرشادياً للمكونات باستخدام الذكاء الاصطناعي. النتائج ليست فتوى شرعية رسمية ولا تُغني عن استشارة العلماء والمتخصصين. نبذل قصارى جهدنا لتقديم معلومات دقيقة، لكننا لا نتحمل أي مسؤولية عن القرارات المتخذة بناءً على هذه النتائج. يُرجى التحقق من المصادر الرسمية والهيئات الشرعية المعتمدة للحالات الحساسة."
    : isFr
    ? "HalalCheck AI fournit une analyse indicative des ingrédients à l'aide de l'IA. Les résultats ne constituent pas un avis religieux officiel. Nous faisons de notre mieux pour fournir des informations précises, mais nous ne sommes pas responsables des décisions prises sur la base de ces résultats."
    : "HalalCheck AI provides informational ingredient analysis using AI. Results are not official religious rulings. We strive for accuracy but are not responsible for decisions made based on these results. Please verify with official sources for sensitive cases.";

  return (
    <div className="min-h-screen bg-background">
      <Helmet><title>{title} | HalalCheck AI</title></Helmet>
      <AppHeader />
      <main className="container max-w-lg pb-24 pt-6 space-y-5">
        <h1 className="text-xl font-bold text-foreground text-center">{title}</h1>
        <div className="rounded-2xl bg-suspicious/5 border border-suspicious/20 p-5">
          <div className="flex items-center gap-2 mb-3">
            <AlertTriangle className="w-5 h-5 text-suspicious" />
            <h2 className="font-bold text-suspicious">{isAr ? "تنبيه مهم" : isFr ? "Avertissement important" : "Important Notice"}</h2>
          </div>
          <p className="text-sm text-muted-foreground leading-relaxed">{content}</p>
        </div>
      </main>
    </div>
  );
};

export default Disclaimer;
