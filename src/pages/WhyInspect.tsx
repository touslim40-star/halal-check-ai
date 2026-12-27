import { useLanguage } from "@/contexts/LanguageContext";
import AppHeader from "@/components/AppHeader";
import { Helmet } from "react-helmet-async";
import { ShieldCheck, Eye, Heart, AlertTriangle, Lightbulb, ArrowRight, Scan, BookOpen, Users, TrendingUp, ShieldAlert, CheckCircle2 } from "lucide-react";
import { useNavigate } from "react-router-dom";

const WhyInspect = () => {
  const { t, lang } = useLanguage();
  const navigate = useNavigate();

  const content = {
    ar: {
      mainTitle: "لماذا يجب عليك فحص كل منتج قبل شرائه؟",
      mainDesc: "اكتشف الحقيقة المخفية وراء ملصقات المنتجات الغذائية والتجميلية",
      ctaBtn: "ابدأ الفحص الآن",
      ctaBlog: "اقرأ المقالات",
      sections: [
        {
          icon: AlertTriangle,
          title: "مكونات مخفية خطيرة في طعامك",
          desc: "هل تعلم أن أكثر من 60% من المنتجات الغذائية تحتوي على مكونات لا يمكن فهمها بسهولة؟ مواد مثل E471 (أحادي وثنائي الجليسريد) قد تكون مشتقة من شحم الخنزير دون أن يُذكر ذلك على الملصق. E120 (الكارمين) يُستخرج من حشرات القرمز ويُضاف للمشروبات والحلويات كملون أحمر.",
          color: "text-harmful",
          bg: "bg-harmful/8 border-harmful/20"
        },
        {
          icon: Eye,
          title: "الخداع التسويقي: لا تثق بالكلمات الجميلة",
          desc: "كلمات مثل 'طبيعي 100%' و'صحي' و'خالٍ من المواد الحافظة' تُستخدم كأدوات تسويقية لجذب المستهلكين. لكن الحقيقة أن منتجاً 'طبيعياً' قد يحتوي على مكونات حيوانية محرمة، ومنتج 'صحي' قد يكون مليئاً بالسكر والمضافات الكيميائية. تطبيقنا يكشف هذه الحيل فوراً.",
          color: "text-suspicious",
          bg: "bg-suspicious/8 border-suspicious/20"
        },
        {
          icon: Heart,
          title: "صحتك وصحة عائلتك أولاً",
          desc: "التحقق من المكونات لا يقتصر على الحلال والحرام فقط. بعض المكونات تسبب حساسية، وبعضها مرتبط بأمراض مزمنة عند الاستهلاك المفرط. تطبيقنا يعطيك تحذيرات صحية واضحة تساعدك في حماية نفسك وعائلتك.",
          color: "text-safe",
          bg: "bg-safe/8 border-safe/20"
        },
        {
          icon: ShieldAlert,
          title: "لا تستطيع قراءة المكونات؟ لست وحدك!",
          desc: "أسماء المكونات الكيميائية والأرقام مثل E322، E100، E330 تبدو مربكة لمعظم الناس. حتى المتعلمون يجدون صعوبة في فهم ما يأكلونه. تطبيقنا يحل هذه المشكلة: فقط صوّر المنتج وسنخبرك بكل شيء بلغة بسيطة.",
          color: "text-primary",
          bg: "bg-primary/8 border-primary/20"
        },
        {
          icon: Lightbulb,
          title: "الذكاء الاصطناعي في خدمة غذائك",
          desc: "بدلاً من البحث يدوياً عن كل مكون، يقوم تطبيقنا بتحليل الصورة خلال ثوانٍ باستخدام أحدث تقنيات الذكاء الاصطناعي. يعطيك نتيجة واضحة مع تقييم لكل مكون ونسبة ثقة في الحكم.",
          color: "text-primary",
          bg: "bg-primary/8 border-primary/20"
        }
      ],
      statsTitle: "أرقام تهمك",
      stats: [
        { value: "60%+", label: "من المنتجات تحتوي مكونات غير واضحة" },
        { value: "3 ثوانٍ", label: "فقط لتحليل أي منتج" },
        { value: "200+", label: "مكون في قاعدة بياناتنا" },
        { value: "100%", label: "مجاني بالكامل" }
      ],
      howTitle: "كيف يعمل التطبيق؟",
      steps: [
        { icon: Scan, title: "صوّر المنتج", desc: "التقط صورة لقائمة المكونات أو استخدم الباركود" },
        { icon: TrendingUp, title: "التحليل الذكي", desc: "الذكاء الاصطناعي يفحص كل مكون ويحدد حكمه" },
        { icon: CheckCircle2, title: "النتيجة الواضحة", desc: "تحصل على تقرير مفصل مع بدائل حلال" }
      ]
    },
    fr: {
      mainTitle: "Pourquoi devez-vous vérifier chaque produit avant de l'acheter ?",
      mainDesc: "Découvrez la vérité cachée derrière les étiquettes des produits alimentaires et cosmétiques",
      ctaBtn: "Commencer l'analyse",
      ctaBlog: "Lire les articles",
      sections: [
        {
          icon: AlertTriangle,
          title: "Des ingrédients dangereux cachés dans votre nourriture",
          desc: "Saviez-vous que plus de 60% des produits alimentaires contiennent des ingrédients difficiles à comprendre ? Des substances comme E471 peuvent être dérivées de graisse de porc sans que ce soit mentionné sur l'étiquette. E120 (carmin) est extrait d'insectes et ajouté aux boissons et confiseries.",
          color: "text-harmful",
          bg: "bg-harmful/8 border-harmful/20"
        },
        {
          icon: Eye,
          title: "Marketing trompeur : Ne faites pas confiance aux belles paroles",
          desc: "'100% naturel', 'sain', 'sans conservateurs' sont des outils marketing. Un produit 'naturel' peut contenir des ingrédients haram, un produit 'sain' peut être plein de sucre et d'additifs chimiques. Notre app détecte ces pièges instantanément.",
          color: "text-suspicious",
          bg: "bg-suspicious/8 border-suspicious/20"
        },
        {
          icon: Heart,
          title: "Votre santé et celle de votre famille d'abord",
          desc: "La vérification des ingrédients ne concerne pas seulement le halal. Certains ingrédients causent des allergies, d'autres sont liés à des maladies chroniques. Notre app donne des avertissements clairs pour votre protection.",
          color: "text-safe",
          bg: "bg-safe/8 border-safe/20"
        },
        {
          icon: ShieldAlert,
          title: "Vous ne pouvez pas lire les ingrédients ? Vous n'êtes pas seul !",
          desc: "Les noms chimiques et les E-numbers comme E322, E100, E330 sont déroutants pour la plupart des gens. Notre app résout ce problème : photographiez le produit et nous vous expliquerons tout simplement.",
          color: "text-primary",
          bg: "bg-primary/8 border-primary/20"
        },
        {
          icon: Lightbulb,
          title: "L'intelligence artificielle au service de votre alimentation",
          desc: "Au lieu de chercher manuellement chaque ingrédient, notre app analyse l'image en secondes grâce à l'IA la plus avancée. Résultat clair avec évaluation de chaque ingrédient et niveau de confiance.",
          color: "text-primary",
          bg: "bg-primary/8 border-primary/20"
        }
      ],
      statsTitle: "Chiffres importants",
      stats: [
        { value: "60%+", label: "des produits contiennent des ingrédients obscurs" },
        { value: "3 sec", label: "pour analyser un produit" },
        { value: "200+", label: "ingrédients dans notre base" },
        { value: "100%", label: "gratuit" }
      ],
      howTitle: "Comment ça marche ?",
      steps: [
        { icon: Scan, title: "Photographiez", desc: "Prenez une photo des ingrédients ou scannez le code-barres" },
        { icon: TrendingUp, title: "Analyse IA", desc: "L'IA vérifie chaque ingrédient et détermine son statut" },
        { icon: CheckCircle2, title: "Résultat clair", desc: "Rapport détaillé avec alternatives halal" }
      ]
    },
    en: {
      mainTitle: "Why should you check every product before buying?",
      mainDesc: "Discover the hidden truth behind food and cosmetic product labels",
      ctaBtn: "Start Scanning Now",
      ctaBlog: "Read Articles",
      sections: [
        {
          icon: AlertTriangle,
          title: "Dangerous hidden ingredients in your food",
          desc: "Did you know that over 60% of food products contain ingredients that are difficult to understand? Substances like E471 (mono and diglycerides) may be derived from pork fat without being clearly stated on the label. E120 (carmine) is extracted from cochineal insects and added to drinks and sweets.",
          color: "text-harmful",
          bg: "bg-harmful/8 border-harmful/20"
        },
        {
          icon: Eye,
          title: "Marketing deception: Don't trust beautiful words",
          desc: "'100% natural', 'healthy', 'preservative-free' are marketing tools. A 'natural' product may contain haram ingredients, a 'healthy' product may be full of sugar and chemical additives. Our app detects these tricks instantly.",
          color: "text-suspicious",
          bg: "bg-suspicious/8 border-suspicious/20"
        },
        {
          icon: Heart,
          title: "Your health and your family's health come first",
          desc: "Ingredient verification is not just about halal. Some ingredients cause allergies, others are linked to chronic diseases. Our app gives clear health warnings to protect you and your family.",
          color: "text-safe",
          bg: "bg-safe/8 border-safe/20"
        },
        {
          icon: ShieldAlert,
          title: "Can't read ingredients? You're not alone!",
          desc: "Chemical names and E-numbers like E322, E100, E330 are confusing for most people. Our app solves this: photograph the product and we'll explain everything in simple language.",
          color: "text-primary",
          bg: "bg-primary/8 border-primary/20"
        },
        {
          icon: Lightbulb,
          title: "AI at the service of your food",
          desc: "Instead of manually searching for each ingredient, our app analyzes the image in seconds using the latest AI technology. Clear result with evaluation of each ingredient and confidence level.",
          color: "text-primary",
          bg: "bg-primary/8 border-primary/20"
        }
      ],
      statsTitle: "Numbers that matter",
      stats: [
        { value: "60%+", label: "of products contain unclear ingredients" },
        { value: "3 sec", label: "to analyze any product" },
        { value: "200+", label: "ingredients in our database" },
        { value: "100%", label: "completely free" }
      ],
      howTitle: "How does it work?",
      steps: [
        { icon: Scan, title: "Photograph", desc: "Take a photo of ingredients or scan the barcode" },
        { icon: TrendingUp, title: "AI Analysis", desc: "AI checks every ingredient and determines its status" },
        { icon: CheckCircle2, title: "Clear Result", desc: "Detailed report with halal alternatives" }
      ]
    }
  };

  const displayLang = lang === "ar" || lang === "fr" ? lang : "en";
  const c = content[displayLang];

  return (
    <div className="min-h-screen bg-background transition-colors">
      <Helmet>
        <title>{c.mainTitle} | HalalCheck AI</title>
        <meta name="description" content={c.mainDesc} />
      </Helmet>
      <AppHeader />
      <main className="container max-w-lg pb-24 pt-6 space-y-6">
        {/* Hero */}
        <div className="text-center space-y-3 animate-fade-up">
          <div className="w-16 h-16 rounded-2xl bg-primary/15 flex items-center justify-center mx-auto">
            <ShieldCheck className="w-8 h-8 text-primary" />
          </div>
          <h1 className="text-xl font-bold text-foreground leading-tight">{c.mainTitle}</h1>
          <p className="text-sm text-muted-foreground">{c.mainDesc}</p>
          <div className="flex gap-3 justify-center pt-2">
            <button
              onClick={() => navigate("/")}
              className="px-6 py-3 rounded-xl bg-primary text-primary-foreground font-bold text-sm flex items-center gap-2 hover:bg-primary/90 active:scale-[0.97] transition-all shadow-lg shadow-primary/25"
            >
              <Scan className="w-4 h-4" />
              {c.ctaBtn}
              <ArrowRight className="w-4 h-4" />
            </button>
            <button
              onClick={() => navigate("/مقالات")}
              className="px-4 py-3 rounded-xl border-2 border-primary/20 text-primary font-medium text-sm hover:bg-primary/5 transition-all"
            >
              <BookOpen className="w-4 h-4 inline-block me-1" />
              {c.ctaBlog}
            </button>
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 gap-3 animate-fade-up" style={{ animationDelay: "0.1s" }}>
          {c.stats.map((stat, i) => (
            <div key={i} className="rounded-xl bg-primary/5 border border-primary/10 p-3 text-center">
              <p className="text-lg font-bold text-primary">{stat.value}</p>
              <p className="text-[11px] text-muted-foreground">{stat.label}</p>
            </div>
          ))}
        </div>

        {/* Sections */}
        {c.sections.map((section, i) => (
          <div
            key={i}
            className={`rounded-2xl border p-4 ${section.bg} animate-fade-up`}
            style={{ animationDelay: `${(i + 2) * 0.1}s` }}
          >
            <div className="flex items-center gap-2 mb-2">
              <section.icon className={`w-5 h-5 ${section.color}`} />
              <h3 className={`font-bold text-sm ${section.color}`}>{section.title}</h3>
            </div>
            <p className="text-sm text-muted-foreground leading-relaxed">{section.desc}</p>
          </div>
        ))}

        {/* How it works */}
        <div className="space-y-3 animate-fade-up" style={{ animationDelay: "0.7s" }}>
          <h2 className="text-lg font-bold text-foreground text-center">{c.howTitle}</h2>
          <div className="space-y-3">
            {c.steps.map((step, i) => (
              <div key={i} className="flex items-start gap-3 rounded-xl bg-card border p-3">
                <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center shrink-0">
                  <step.icon className="w-5 h-5 text-primary" />
                </div>
                <div>
                  <p className="font-bold text-sm text-foreground">{step.title}</p>
                  <p className="text-xs text-muted-foreground">{step.desc}</p>
                </div>
                <span className="text-primary/30 font-bold text-lg shrink-0">{i + 1}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Trust */}
        <div className="rounded-2xl bg-gradient-to-br from-primary/10 to-primary/5 border border-primary/20 p-5 text-center animate-fade-up" style={{ animationDelay: "0.8s" }}>
          <Users className="w-8 h-8 text-primary mx-auto mb-2" />
          <p className="font-bold text-foreground">
            {lang === "ar" ? "انضم لآلاف المستخدمين الذين يفحصون منتجاتهم يومياً" :
             lang === "fr" ? "Rejoignez des milliers d'utilisateurs qui vérifient leurs produits quotidiennement" :
             "Join thousands of users who check their products daily"}
          </p>
          <button
            onClick={() => navigate("/")}
            className="mt-3 px-8 py-3 rounded-xl bg-primary text-primary-foreground font-bold text-sm hover:bg-primary/90 active:scale-[0.97] transition-all shadow-lg shadow-primary/25"
          >
            {c.ctaBtn} →
          </button>
        </div>
      </main>
    </div>
  );
};

export default WhyInspect;
