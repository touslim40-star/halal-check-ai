import AppHeader from "@/components/AppHeader";
import { useLanguage } from "@/contexts/LanguageContext";
import { Helmet } from "react-helmet-async";

const TermsOfUse = () => {
  const { lang } = useLanguage();
  const isAr = lang === "ar";
  const isFr = lang === "fr";
  const title = isAr ? "شروط الاستخدام" : isFr ? "Conditions d'utilisation" : "Terms of Use";

  const sections = isAr ? [
    { t: "القبول", c: "باستخدامك لتطبيق HalalCheck AI، فإنك توافق على هذه الشروط. إذا لم توافق، يُرجى عدم استخدام التطبيق." },
    { t: "الخدمة", c: "نقدم خدمة تحليل مكونات المنتجات باستخدام الذكاء الاصطناعي. النتائج استرشادية وليست فتوى شرعية رسمية." },
    { t: "المسؤولية", c: "لا نتحمل مسؤولية أي قرار يُتخذ بناءً على نتائج التحليل. يُنصح بمراجعة متخصص شرعي." },
    { t: "المحتوى", c: "يُحظر استخدام التطبيق لأغراض غير قانونية أو نشر محتوى مسيء." },
    { t: "التعديلات", c: "نحتفظ بحق تعديل هذه الشروط في أي وقت. سيتم إخطارك بالتغييرات." },
  ] : isFr ? [
    { t: "Acceptation", c: "En utilisant HalalCheck AI, vous acceptez ces conditions. Si vous n'acceptez pas, veuillez ne pas utiliser l'application." },
    { t: "Service", c: "Nous fournissons un service d'analyse des ingrédients par IA. Les résultats sont indicatifs et ne constituent pas un avis religieux officiel." },
    { t: "Responsabilité", c: "Nous ne sommes pas responsables des décisions prises sur la base des résultats d'analyse." },
    { t: "Contenu", c: "L'utilisation de l'application à des fins illégales ou pour publier du contenu offensant est interdite." },
    { t: "Modifications", c: "Nous nous réservons le droit de modifier ces conditions à tout moment." },
  ] : [
    { t: "Acceptance", c: "By using HalalCheck AI, you agree to these terms. If you don't agree, please don't use the application." },
    { t: "Service", c: "We provide an AI-based ingredient analysis service. Results are informational and not official religious rulings." },
    { t: "Liability", c: "We are not responsible for decisions made based on analysis results. Consulting a specialist is recommended." },
    { t: "Content", c: "Using the application for illegal purposes or posting offensive content is prohibited." },
    { t: "Changes", c: "We reserve the right to modify these terms at any time." },
  ];

  return (
    <div className="min-h-screen bg-background">
      <Helmet><title>{title} | HalalCheck AI</title></Helmet>
      <AppHeader />
      <main className="container max-w-lg pb-24 pt-6 space-y-5">
        <h1 className="text-xl font-bold text-foreground text-center">{title}</h1>
        {sections.map((s, i) => (
          <div key={i} className="rounded-2xl bg-card border p-5">
            <h2 className="font-bold text-foreground mb-2">{s.t}</h2>
            <p className="text-sm text-muted-foreground leading-relaxed">{s.c}</p>
          </div>
        ))}
      </main>
    </div>
  );
};

export default TermsOfUse;
