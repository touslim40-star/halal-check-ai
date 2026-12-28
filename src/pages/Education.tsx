import { useLanguage } from "@/contexts/LanguageContext";
import AppHeader from "@/components/AppHeader";
import { ShieldCheck, ShieldAlert, ShieldQuestion, ArrowRight } from "lucide-react";

const commonIngredients = {
  haram: [
    { name: "E120", ar: "كارمين (من حشرة القرمز)", fr: "Carmin (insecte cochenille)", en: "Carmine (cochineal insect)" },
    { name: "E441", ar: "جيلاتين (غالباً حيواني)", fr: "Gélatine (souvent animale)", en: "Gelatin (often animal-based)" },
    { name: "E542", ar: "فوسفات العظام", fr: "Phosphate d'os", en: "Bone phosphate" },
    { name: "E904", ar: "شيلاك (من حشرة اللّك)", fr: "Shellac (insecte lac)", en: "Shellac (lac insect)" },
    { name: "E471", ar: "أحادي وثنائي الجليسريد (قد يكون حيواني)", fr: "Mono et diglycérides (peut-être animal)", en: "Mono & diglycerides (may be animal)" },
  ],
  suspicious: [
    { name: "E472", ar: "استرات الأحماض الدهنية", fr: "Esters d'acides gras", en: "Fatty acid esters" },
    { name: "E322", ar: "ليسيثين (مصدر غير محدد)", fr: "Lécithine (source non précisée)", en: "Lecithin (unspecified source)" },
    { name: "E631", ar: "إينوسينات الصوديوم", fr: "Inosinate de sodium", en: "Sodium inosinate" },
    { name: "E635", ar: "ريبونوكليوتيد الصوديوم", fr: "Ribonucléotides de sodium", en: "Sodium ribonucleotides" },
  ],
  halal: [
    { name: "E100", ar: "كركمين (نباتي)", fr: "Curcumine (végétal)", en: "Curcumin (plant-based)" },
    { name: "E160a", ar: "بيتا كاروتين (نباتي)", fr: "Bêta-carotène (végétal)", en: "Beta-carotene (plant-based)" },
    { name: "E300", ar: "فيتامين ج (حمض الأسكوربيك)", fr: "Vitamine C (acide ascorbique)", en: "Vitamin C (ascorbic acid)" },
    { name: "E330", ar: "حمض الستريك (نباتي)", fr: "Acide citrique (végétal)", en: "Citric acid (plant-based)" },
    { name: "E440", ar: "بكتين (نباتي)", fr: "Pectine (végétal)", en: "Pectin (plant-based)" },
  ],
};

const tips = {
  ar: [
    "تحقق دائماً من مصدر الجيلاتين: هل هو نباتي أم حيواني؟",
    "المنتجات المكتوب عليها 'طبيعي' ليست بالضرورة حلال",
    "E471 من أكثر المكونات شيوعاً التي قد تكون حيوانية المصدر",
    "ابحث عن شهادات الحلال المعتمدة على العبوة",
    "الكحول المستخدم في النكهات قد يكون حراماً",
  ],
  fr: [
    "Vérifiez toujours la source de la gélatine : végétale ou animale ?",
    "Les produits marqués 'naturel' ne sont pas forcément halal",
    "E471 est l'un des ingrédients les plus courants pouvant être d'origine animale",
    "Recherchez les certifications halal reconnues sur l'emballage",
    "L'alcool utilisé dans les arômes peut être haram",
  ],
  en: [
    "Always check the source of gelatin: plant or animal-based?",
    "Products labeled 'natural' aren't necessarily halal",
    "E471 is one of the most common potentially animal-derived ingredients",
    "Look for certified halal labels on the packaging",
    "Alcohol used in flavorings may be haram",
  ],
};

const Education = () => {
  const { t, lang } = useLanguage();

  const displayLang = lang === "ar" || lang === "fr" ? lang : "en";
  const getDesc = (item: { ar: string; fr: string; en: string }) => item[displayLang];
  const currentTips = tips[displayLang];

  return (
    <div className="min-h-screen bg-background transition-colors">
      <AppHeader />
      <main className="container max-w-lg pb-8 pt-6 space-y-6">
        <div className="text-center">
          <h1 className="text-xl font-bold text-foreground">{t("educationTitle")}</h1>
          <p className="text-sm text-muted-foreground mt-1">{t("educationDesc")}</p>
        </div>

        {/* Haram ingredients */}
        <div className="rounded-2xl bg-harmful/5 border border-harmful/20 p-4">
          <div className="flex items-center gap-2 mb-3">
            <ShieldAlert className="w-5 h-5 text-harmful" />
            <h3 className="font-bold text-harmful">{t("commonHaram")}</h3>
          </div>
          <div className="space-y-2">
            {commonIngredients.haram.map((ing) => (
              <div key={ing.name} className="flex items-center gap-3 rounded-xl bg-harmful/8 border border-harmful/15 p-2.5">
                <span className="text-xs font-mono font-bold text-harmful bg-harmful/15 px-2 py-0.5 rounded">{ing.name}</span>
                <span className="text-sm text-foreground">{getDesc(ing)}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Suspicious ingredients */}
        <div className="rounded-2xl bg-suspicious/5 border border-suspicious/20 p-4">
          <div className="flex items-center gap-2 mb-3">
            <ShieldQuestion className="w-5 h-5 text-suspicious" />
            <h3 className="font-bold text-suspicious">{t("commonSuspicious")}</h3>
          </div>
          <div className="space-y-2">
            {commonIngredients.suspicious.map((ing) => (
              <div key={ing.name} className="flex items-center gap-3 rounded-xl bg-suspicious/8 border border-suspicious/15 p-2.5">
                <span className="text-xs font-mono font-bold text-suspicious bg-suspicious/15 px-2 py-0.5 rounded">{ing.name}</span>
                <span className="text-sm text-foreground">{getDesc(ing)}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Halal ingredients */}
        <div className="rounded-2xl bg-safe/5 border border-safe/20 p-4">
          <div className="flex items-center gap-2 mb-3">
            <ShieldCheck className="w-5 h-5 text-safe" />
            <h3 className="font-bold text-safe">{t("commonHalal")}</h3>
          </div>
          <div className="space-y-2">
            {commonIngredients.halal.map((ing) => (
              <div key={ing.name} className="flex items-center gap-3 rounded-xl bg-safe/8 border border-safe/15 p-2.5">
                <span className="text-xs font-mono font-bold text-safe bg-safe/15 px-2 py-0.5 rounded">{ing.name}</span>
                <span className="text-sm text-foreground">{getDesc(ing)}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Tips */}
        <div className="rounded-2xl bg-card border p-4">
          <h3 className="font-bold text-foreground mb-3">💡 {t("tipsTitle")}</h3>
          <div className="space-y-2">
            {currentTips.map((tip, i) => (
              <div key={i} className="flex items-start gap-2 text-sm text-muted-foreground">
                <ArrowRight className="w-3.5 h-3.5 mt-0.5 shrink-0 text-primary" />
                <span>{tip}</span>
              </div>
            ))}
          </div>
        </div>
      </main>
    </div>
  );
};

export default Education;