import { Link } from "react-router-dom";
import { useLanguage } from "@/contexts/LanguageContext";
import AppHeader from "@/components/AppHeader";
import { ingredientPages } from "@/data/ingredientPages";
import { ShieldCheck, ShieldAlert, ShieldQuestion } from "lucide-react";
import { Helmet } from "react-helmet-async";

const statusIcons = { halal: ShieldCheck, haram: ShieldAlert, suspicious: ShieldQuestion };
const statusColors = { halal: "text-safe border-safe/20 bg-safe/5", haram: "text-harmful border-harmful/20 bg-harmful/5", suspicious: "text-suspicious border-suspicious/20 bg-suspicious/5" };
const badgeColors = { halal: "bg-safe text-safe-foreground", haram: "bg-harmful text-harmful-foreground", suspicious: "bg-suspicious text-suspicious-foreground" };

const IngredientsList = () => {
  const { lang, t } = useLanguage();

  return (
    <div className="min-h-screen bg-background">
      <Helmet>
        <title>{lang === "ar" ? "قائمة المكونات والمضافات الغذائية | HalalCheck AI" : "Ingredients & Food Additives | HalalCheck AI"}</title>
        <meta name="description" content={lang === "ar" ? "دليل شامل للمكونات والمضافات الغذائية (E-numbers) مع تحديد حكمها الشرعي: حلال أم حرام أم مشبوه" : "Complete guide to food ingredients and additives (E-numbers) with halal status"} />
      </Helmet>
      <AppHeader />
      <main className="container max-w-lg pb-24 pt-6 space-y-5">
        <div className="text-center">
          <h1 className="text-xl font-bold text-foreground">
            {lang === "ar" ? "📋 قائمة المكونات والمضافات" : lang === "fr" ? "📋 Liste des ingrédients et additifs" : "📋 Ingredients & Additives List"}
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            {lang === "ar" ? "اضغط على أي مكون لمعرفة تفاصيله وحكمه" : lang === "fr" ? "Cliquez sur un ingrédient pour voir ses détails" : "Click any ingredient for details"}
          </p>
        </div>

        <div className="space-y-3">
          {ingredientPages.map((ing) => {
            const Icon = statusIcons[ing.status];
            return (
              <Link key={ing.slug} to={`/${ing.slug}`} className={`block rounded-2xl border p-4 ${statusColors[ing.status]} hover:scale-[1.01] transition-transform`}>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <Icon className={`w-5 h-5 ${ing.status === "halal" ? "text-safe" : ing.status === "haram" ? "text-harmful" : "text-suspicious"}`} />
                    <div>
                      <span className="font-mono font-bold text-foreground">{ing.code}</span>
                      <span className="mx-2 text-muted-foreground">·</span>
                      <span className="text-sm text-foreground">{ing.name[lang]}</span>
                    </div>
                  </div>
                  <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${badgeColors[ing.status]}`}>
                    {t(ing.status)}
                  </span>
                </div>
              </Link>
            );
          })}
        </div>
      </main>
    </div>
  );
};

export default IngredientsList;
