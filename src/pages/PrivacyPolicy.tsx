import AppHeader from "@/components/AppHeader";
import { useLanguage } from "@/contexts/LanguageContext";
import { Helmet } from "react-helmet-async";

const PrivacyPolicy = () => {
  const { lang } = useLanguage();
  const isAr = lang === "ar";
  const isFr = lang === "fr";

  const title = isAr ? "سياسة الخصوصية" : isFr ? "Politique de confidentialité" : "Privacy Policy";

  const sections = isAr ? [
    { t: "جمع البيانات", c: "نجمع فقط الصور التي ترفعها لتحليل المكونات. لا نحتفظ بالصور بعد التحليل. نستخدم ملفات تعريف الارتباط (كوكيز) لتحسين تجربتك." },
    { t: "استخدام البيانات", c: "نستخدم بياناتك فقط لتقديم خدمة تحليل المكونات. لا نبيع أو نشارك بياناتك مع أطراف ثالثة." },
    { t: "الإعلانات", c: "نستخدم Monetag لعرض الإعلانات بعد قبولك ملفات تعريف الارتباط. يمكنك رفضها لمنع تحميل كود الإعلانات. لا تُحمّل الإعلانات لحسابات Premium وVIP. تفاصيل الشبكة: https://monetag.com/privacy-policy/" },
    { t: "حقوقك", c: "يمكنك طلب حذف بياناتك في أي وقت عبر التواصل معنا. يمكنك أيضاً تعطيل الكوكيز من إعدادات متصفحك." },
    { t: "التواصل", c: "لأي استفسار حول الخصوصية، تواصل معنا عبر صفحة اتصل بنا." },
  ] : isFr ? [
    { t: "Collecte de données", c: "Nous ne collectons que les images que vous téléchargez pour l'analyse des ingrédients. Nous ne conservons pas les images après l'analyse." },
    { t: "Utilisation des données", c: "Vos données sont utilisées uniquement pour fournir le service d'analyse. Nous ne vendons ni ne partageons vos données." },
    { t: "Publicités", c: "Nous utilisons Monetag après votre acceptation des cookies. Refuser empêche le chargement du code publicitaire. Les comptes Premium et VIP sont sans publicité. Documentation du réseau : https://monetag.com/privacy-policy/" },
    { t: "Vos droits", c: "Vous pouvez demander la suppression de vos données à tout moment en nous contactant." },
    { t: "Contact", c: "Pour toute question sur la confidentialité, contactez-nous via notre page de contact." },
  ] : [
    { t: "Data Collection", c: "We only collect images you upload for ingredient analysis. We do not retain images after analysis." },
    { t: "Data Usage", c: "Your data is used solely to provide the ingredient analysis service. We do not sell or share your data." },
    { t: "Advertising", c: "We use Monetag after you accept cookies. Declining prevents the advertising code from loading. Ads are not loaded for Premium or VIP accounts. Network documentation: https://monetag.com/privacy-policy/" },
    { t: "Your Rights", c: "You can request deletion of your data at any time by contacting us." },
    { t: "Contact", c: "For any privacy questions, contact us through our contact page." },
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

export default PrivacyPolicy;
