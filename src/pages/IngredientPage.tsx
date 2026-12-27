import { useParams, Link } from "react-router-dom";
import { useLanguage } from "@/contexts/LanguageContext";
import AppHeader from "@/components/AppHeader";
import { ingredientPages } from "@/data/ingredientPages";
import { ShieldCheck, ShieldAlert, ShieldQuestion, ArrowLeft, Beaker, UtensilsCrossed, Lightbulb } from "lucide-react";
import { Helmet } from "react-helmet-async";

const statusConfig = {
  halal: { icon: ShieldCheck, color: "text-safe", bg: "bg-safe/10 border-safe/20", badge: "bg-safe text-safe-foreground" },
  haram: { icon: ShieldAlert, color: "text-harmful", bg: "bg-harmful/10 border-harmful/20", badge: "bg-harmful text-harmful-foreground" },
  suspicious: { icon: ShieldQuestion, color: "text-suspicious", bg: "bg-suspicious/10 border-suspicious/20", badge: "bg-suspicious text-suspicious-foreground" },
};

const IngredientPage = () => {
  const { slug } = useParams<{ slug: string }>();
  const { lang, t } = useLanguage();
  const displayLang = lang === "ar" || lang === "fr" ? lang : "en";

  const ingredient = ingredientPages.find((p) => p.slug === slug);

  if (!ingredient) {
    return (
      <div className="min-h-screen bg-background">
        <AppHeader />
        <main className="container max-w-lg py-12 text-center">
          <p className="text-muted-foreground">الصفحة غير موجودة</p>
          <Link to="/" className="text-primary underline mt-4 block">العودة للرئيسية</Link>
        </main>
      </div>
    );
  }

  const config = statusConfig[ingredient.status];
  const StatusIcon = config.icon;
  const statusLabel = t(ingredient.status);

  return (
    <div className="min-h-screen bg-background">
      <Helmet>
        <title>{`${ingredient.code} - ${ingredient.name[displayLang]} | HalalCheck AI`}</title>
        <meta name="description" content={ingredient.description[lang].slice(0, 155)} />
        <link rel="canonical" href={`https://halal-check-insight.lovable.app/${ingredient.slug}`} />
      </Helmet>
      <AppHeader />
      <main className="container max-w-lg pb-24 pt-6 space-y-5">
        <Link to="/قائمة-المكونات" className="inline-flex items-center gap-1 text-sm text-primary hover:underline">
          <ArrowLeft className="w-4 h-4" />
          {lang === "ar" ? "قائمة المكونات" : lang === "fr" ? "Liste des ingrédients" : "Ingredients list"}
        </Link>

        {/* Header */}
        <div className={`rounded-2xl border p-5 ${config.bg} animate-fade-up`}>
          <div className="flex items-center justify-between mb-3">
            <span className="text-2xl font-mono font-bold text-foreground">{ingredient.code}</span>
            <span className={`px-3 py-1 rounded-full text-xs font-bold ${config.badge}`}>
              {statusLabel}
            </span>
          </div>
          <h1 className="text-xl font-bold text-foreground mb-1">{ingredient.name[lang]}</h1>
          <p className="text-sm text-muted-foreground">{ingredient.origin[lang]}</p>
        </div>

        {/* Description */}
        <div className="rounded-2xl bg-card border p-5 animate-fade-up" style={{ animationDelay: "0.1s" }}>
          <div className="flex items-center gap-2 mb-3">
            <StatusIcon className={`w-5 h-5 ${config.color}`} />
            <h2 className="font-bold text-foreground">
              {lang === "ar" ? "ما هو " + ingredient.code + "؟" : lang === "fr" ? "Qu'est-ce que " + ingredient.code + " ?" : "What is " + ingredient.code + "?"}
            </h2>
          </div>
          <p className="text-sm text-muted-foreground leading-relaxed">{ingredient.description[lang]}</p>
        </div>

        {/* Details */}
        <div className="rounded-2xl bg-card border p-5 animate-fade-up" style={{ animationDelay: "0.15s" }}>
          <div className="flex items-center gap-2 mb-3">
            <Beaker className="w-5 h-5 text-primary" />
            <h2 className="font-bold text-foreground">
              {lang === "ar" ? "تفاصيل إضافية" : lang === "fr" ? "Détails supplémentaires" : "Additional Details"}
            </h2>
          </div>
          <p className="text-sm text-muted-foreground leading-relaxed">{ingredient.details[lang]}</p>
        </div>

        {/* Used in */}
        <div className="rounded-2xl bg-card border p-5 animate-fade-up" style={{ animationDelay: "0.2s" }}>
          <div className="flex items-center gap-2 mb-3">
            <UtensilsCrossed className="w-5 h-5 text-primary" />
            <h2 className="font-bold text-foreground">
              {lang === "ar" ? "يوجد في" : lang === "fr" ? "Présent dans" : "Found in"}
            </h2>
          </div>
          <div className="flex flex-wrap gap-2">
            {ingredient.usedIn[lang].map((item, i) => (
              <span key={i} className="px-3 py-1.5 rounded-full bg-muted text-xs text-foreground">{item}</span>
            ))}
          </div>
        </div>

        {/* Alternatives */}
        {ingredient.alternatives[lang].length > 0 && (
          <div className="rounded-2xl bg-safe/5 border border-safe/20 p-5 animate-fade-up" style={{ animationDelay: "0.25s" }}>
            <div className="flex items-center gap-2 mb-3">
              <Lightbulb className="w-5 h-5 text-safe" />
              <h2 className="font-bold text-safe">
                {lang === "ar" ? "بدائل حلال" : lang === "fr" ? "Alternatives halal" : "Halal Alternatives"}
              </h2>
            </div>
            <div className="space-y-2">
              {ingredient.alternatives[lang].map((alt, i) => (
                <div key={i} className="flex items-center gap-2 text-sm text-foreground">
                  <ShieldCheck className="w-3.5 h-3.5 text-safe shrink-0" />
                  <span>{alt}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* CTA */}
        <div className="rounded-2xl bg-primary/10 border border-primary/20 p-5 text-center animate-fade-up" style={{ animationDelay: "0.3s" }}>
          <p className="text-sm text-foreground mb-3">
            {lang === "ar" ? "هل تريد فحص منتج يحتوي على هذا المكون؟" : lang === "fr" ? "Voulez-vous vérifier un produit contenant cet ingrédient ?" : "Want to check a product containing this ingredient?"}
          </p>
          <Link to="/" className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-primary text-primary-foreground font-bold text-sm">
            {lang === "ar" ? "افحص الآن" : lang === "fr" ? "Vérifier maintenant" : "Check Now"}
          </Link>
        </div>
      </main>
    </div>
  );
};

export default IngredientPage;
