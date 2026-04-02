import AppHeader from "@/components/AppHeader";
import { useLanguage } from "@/contexts/LanguageContext";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Helmet } from "react-helmet-async";

const FAQ = () => {
  const { lang } = useLanguage();
  const isAr = lang === "ar";
  const isFr = lang === "fr";
  const title = isAr ? "الأسئلة الشائعة" : isFr ? "FAQ" : "FAQ";

  const faqs = isAr ? [
    { q: "كيف يعمل التطبيق؟", a: "تقوم بتصوير المنتج أو رفع صورته، ثم يحلل الذكاء الاصطناعي المكونات ويحدد حكمها الشرعي." },
    { q: "هل النتائج دقيقة 100%؟", a: "نستخدم أحدث تقنيات الذكاء الاصطناعي لكن النتائج استرشادية. يُنصح بمراجعة متخصص شرعي للحالات الحساسة." },
    { q: "هل التطبيق مجاني؟", a: "نعم، التطبيق مجاني بالكامل مع إمكانية الاشتراك في ميزات إضافية مستقبلاً." },
    { q: "ما اللغات المدعومة؟", a: "يدعم التطبيق العربية والفرنسية والإنجليزية." },
    { q: "هل يمكنني مسح الباركود؟", a: "نعم، يمكنك مسح الباركود للحصول على معلومات المنتج مباشرة." },
    { q: "كيف أبلغ عن خطأ في التحليل؟", a: "يمكنك التواصل معنا عبر صفحة اتصل بنا أو إضافة تعليق في قسم المجتمع." },
  ] : isFr ? [
    { q: "Comment fonctionne l'application ?", a: "Photographiez le produit, l'IA analyse les ingrédients et détermine leur statut halal." },
    { q: "Les résultats sont-ils 100% précis ?", a: "Nous utilisons l'IA avancée mais les résultats sont indicatifs. Consultez un spécialiste pour les cas sensibles." },
    { q: "L'application est-elle gratuite ?", a: "Oui, l'application est entièrement gratuite avec des fonctionnalités premium à venir." },
    { q: "Quelles langues sont supportées ?", a: "L'application supporte l'arabe, le français et l'anglais." },
    { q: "Puis-je scanner un code-barres ?", a: "Oui, vous pouvez scanner le code-barres pour obtenir les informations produit." },
  ] : [
    { q: "How does the app work?", a: "Take a photo of the product, AI analyzes ingredients and determines their halal status." },
    { q: "Are results 100% accurate?", a: "We use advanced AI but results are informational. Consult a specialist for sensitive cases." },
    { q: "Is the app free?", a: "Yes, the app is completely free with premium features coming soon." },
    { q: "What languages are supported?", a: "The app supports Arabic, French, and English." },
    { q: "Can I scan a barcode?", a: "Yes, you can scan barcodes to get product information directly." },
  ];

  return (
    <div className="min-h-screen bg-background">
      <Helmet><title>{title} | HalalCheck AI</title></Helmet>
      <AppHeader />
      <main className="container max-w-lg pb-24 pt-6 space-y-5">
        <h1 className="text-xl font-bold text-foreground text-center">❓ {title}</h1>
        <Accordion type="single" collapsible className="space-y-3">
          {faqs.map((faq, i) => (
            <AccordionItem key={i} value={`q-${i}`} className="rounded-2xl bg-card border px-5">
              <AccordionTrigger className="text-sm font-bold text-foreground hover:no-underline">{faq.q}</AccordionTrigger>
              <AccordionContent className="text-sm text-muted-foreground leading-relaxed">{faq.a}</AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      </main>
    </div>
  );
};

export default FAQ;
