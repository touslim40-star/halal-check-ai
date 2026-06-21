import AppHeader from "@/components/AppHeader";
import { useLanguage } from "@/contexts/LanguageContext";
import { ShieldCheck, Zap, Globe, Heart } from "lucide-react";
import { Helmet } from "react-helmet-async";

const AboutUs = () => {
  const { lang } = useLanguage();
  const isAr = lang === "ar";
  const isFr = lang === "fr";
  const title = isAr ? "من نحن" : isFr ? "À propos de nous" : "About Us";

  const features = [
    { icon: ShieldCheck, title: isAr ? "تحليل دقيق" : isFr ? "Analyse précise" : "Accurate Analysis", desc: isAr ? "نستخدم أحدث تقنيات الذكاء الاصطناعي لتحليل المكونات بدقة عالية" : isFr ? "Nous utilisons les dernières technologies IA pour une analyse précise" : "We use cutting-edge AI for precise ingredient analysis" },
    { icon: Zap, title: isAr ? "سريع وسهل" : isFr ? "Rapide et facile" : "Fast & Easy", desc: isAr ? "صوّر المنتج واحصل على النتيجة في ثوانٍ" : isFr ? "Photographiez et obtenez le résultat en secondes" : "Snap a photo and get results in seconds" },
    { icon: Globe, title: isAr ? "متعدد اللغات" : isFr ? "Multilingue" : "Multilingual", desc: isAr ? "يدعم العربية والفرنسية والإنجليزية" : isFr ? "Supporte l'arabe, le français et l'anglais" : "Supports Arabic, French, and English" },
    { icon: Heart, title: isAr ? "مجاني" : isFr ? "Gratuit" : "Free", desc: isAr ? "التطبيق مجاني بالكامل لجميع المستخدمين" : isFr ? "L'application est entièrement gratuite" : "The app is completely free for all users" },
  ];

  const description = isAr
    ? "تعرّف على HalalCheck AI: تطبيق ذكي مجاني لفحص مكونات المنتجات الغذائية والتجميلية وتحديد حكمها الشرعي بالعربية والفرنسية والإنجليزية."
    : isFr
    ? "Découvrez HalalCheck AI : application intelligente et gratuite pour vérifier les ingrédients halal des produits alimentaires et cosmétiques."
    : "Learn about HalalCheck AI: a free smart app to check halal status of food and cosmetic ingredients in Arabic, French and English.";
  const url = "https://halal-check-insight.lovable.app/من-نحن";

  return (
    <div className="min-h-screen bg-background">
      <Helmet>
        <title>{title} | HalalCheck AI</title>
        <meta name="description" content={description} />
        <link rel="canonical" href={url} />
        <meta property="og:title" content={`${title} | HalalCheck AI`} />
        <meta property="og:description" content={description} />
        <meta property="og:url" content={url} />
        <meta property="og:type" content="website" />
      </Helmet>
      <AppHeader />
      <main className="container max-w-lg pb-24 pt-6 space-y-5">
        <div className="text-center">
          <h1 className="text-xl font-bold text-foreground">{title}</h1>
          <p className="text-sm text-muted-foreground mt-2">
            {isAr ? "HalalCheck AI هو تطبيق ذكي لفحص مكونات المنتجات الغذائية والتجميلية وتحديد حكمها الشرعي" : isFr ? "HalalCheck AI est une application intelligente pour vérifier les ingrédients des produits alimentaires et cosmétiques" : "HalalCheck AI is a smart app for checking food and cosmetic product ingredients for halal status"}
          </p>
        </div>
        {features.map((f, i) => (
          <div key={i} className="rounded-2xl bg-card border p-5 flex items-start gap-4 animate-fade-up" style={{ animationDelay: `${i * 0.1}s` }}>
            <div className="w-10 h-10 rounded-xl bg-primary/15 flex items-center justify-center shrink-0">
              <f.icon className="w-5 h-5 text-primary" />
            </div>
            <div>
              <h2 className="font-bold text-foreground text-sm">{f.title}</h2>
              <p className="text-sm text-muted-foreground mt-1">{f.desc}</p>
            </div>
          </div>
        ))}
      </main>
    </div>
  );
};

export default AboutUs;
