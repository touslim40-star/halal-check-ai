import { useLanguage } from "@/contexts/LanguageContext";
import AppHeader from "@/components/AppHeader";
import AdBanner from "@/components/AdBanner";
import { Helmet } from "react-helmet-async";
import { Link } from "react-router-dom";
import { ArrowRight, Tag, Clock } from "lucide-react";

export interface BlogArticle {
  slug: string;
  title: { ar: string; fr: string; en: string };
  excerpt: { ar: string; fr: string; en: string };
  category: { ar: string; fr: string; en: string };
  readTime: string;
  date: string;
  image: string;
}

export const blogPosts: BlogArticle[] = [
  {
    slug: "مكونات-خطيرة",
    title: { ar: "أخطر 10 مكونات في المنتجات الغذائية", fr: "Les 10 ingrédients les plus dangereux", en: "Top 10 Dangerous Food Ingredients" },
    excerpt: { ar: "تعرّف على المكونات التي يجب أن تتجنبها في المنتجات اليومية.", fr: "Découvrez les ingrédients à éviter dans les produits quotidiens.", en: "Learn about ingredients to avoid in everyday products." },
    category: { ar: "تحذيرات", fr: "Alertes", en: "Warnings" },
    readTime: "5 min", date: "2025-01-15", image: "🚨"
  },
  {
    slug: "قراءة-الملصقات",
    title: { ar: "كيف تقرأ ملصقات المنتجات كالمحترفين", fr: "Comment lire les étiquettes comme un pro", en: "How to Read Food Labels Like a Pro" },
    excerpt: { ar: "دليل شامل لفهم ملصقات المنتجات الغذائية.", fr: "Guide complet pour comprendre les étiquettes.", en: "Complete guide to understanding product labels." },
    category: { ar: "تعليم", fr: "Éducation", en: "Education" },
    readTime: "7 min", date: "2025-01-10", image: "📖"
  },
  {
    slug: "بدائل-حلال",
    title: { ar: "أفضل البدائل الحلال للمنتجات الشائعة", fr: "Les meilleures alternatives halal", en: "Best Halal Alternatives" },
    excerpt: { ar: "قائمة بأفضل المنتجات الحلال البديلة.", fr: "Liste des meilleures alternatives halal.", en: "Best halal alternatives for common products." },
    category: { ar: "بدائل", fr: "Alternatives", en: "Alternatives" },
    readTime: "4 min", date: "2025-01-05", image: "✅"
  },
  {
    slug: "هل-e471-حلال-ام-حرام",
    title: { ar: "E471: حلال أم حرام؟ الحقيقة الكاملة", fr: "E471 : Halal ou Haram ?", en: "E471: Halal or Haram?" },
    excerpt: { ar: "E471 من أكثر المضافات إثارة للجدل.", fr: "E471 est l'un des additifs les plus controversés.", en: "E471 is one of the most controversial additives." },
    category: { ar: "مكونات", fr: "Ingrédients", en: "Ingredients" },
    readTime: "6 min", date: "2025-01-20", image: "🔍"
  },
  {
    slug: "الجيلاتين-الحقيقة",
    title: { ar: "الجيلاتين: ما لا يخبرونك به", fr: "La gélatine : ce qu'on ne vous dit pas", en: "Gelatin: What They Don't Tell You" },
    excerpt: { ar: "95% من الجيلاتين التجاري مصدره الخنزير.", fr: "95% de la gélatine provient du porc.", en: "95% of commercial gelatin comes from pork." },
    category: { ar: "مكونات", fr: "Ingrédients", en: "Ingredients" },
    readTime: "5 min", date: "2025-01-18", image: "⚠️"
  },
  {
    slug: "خداع-تسويقي",
    title: { ar: "5 حيل تسويقية تخدعك يومياً", fr: "5 astuces marketing trompeuses", en: "5 Marketing Tricks That Deceive You" },
    excerpt: { ar: "كلمات مثل 'طبيعي' قد تكون مجرد خدعة.", fr: "'Naturel' peut être trompeur.", en: "'Natural' may be misleading." },
    category: { ar: "توعية", fr: "Sensibilisation", en: "Awareness" },
    readTime: "4 min", date: "2025-01-12", image: "🎭"
  },
  {
    slug: "e-numbers-الدليل-الشامل",
    title: { ar: "E-Numbers: الدليل الشامل للمضافات", fr: "E-Numbers : Guide complet", en: "E-Numbers: Complete Guide" },
    excerpt: { ar: "كل ما تحتاج معرفته عن أرقام E.", fr: "Tout sur les E-numbers.", en: "Everything about E-numbers." },
    category: { ar: "دليل", fr: "Guide", en: "Guide" },
    readTime: "8 min", date: "2024-12-28", image: "📋"
  }
];

const Blog = () => {
  const { lang } = useLanguage();
  const displayLang = lang === "ar" || lang === "fr" ? lang : "en";
  const title = lang === "ar" ? "مقالات ودليل الحلال" : lang === "fr" ? "Articles et guide halal" : "Articles & Halal Guide";
  const desc = lang === "ar" ? "مقالات تعليمية حول المكونات الحلال والحرام" : lang === "fr" ? "Articles éducatifs sur les ingrédients halal/haram" : "Educational articles about halal/haram ingredients";

  const url = "https://halal-check-insight.lovable.app/مقالات";
  return (
    <div className="min-h-screen bg-background transition-colors">
      <Helmet>
        <title>{title} | HalalCheck AI</title>
        <meta name="description" content={desc} />
        <link rel="canonical" href={url} />
        <meta property="og:title" content={`${title} | HalalCheck AI`} />
        <meta property="og:description" content={desc} />
        <meta property="og:url" content={url} />
        <meta property="og:type" content="website" />
      </Helmet>
      <AppHeader />
      <main className="container max-w-lg pb-20 pt-6 space-y-4">
        <div className="text-center mb-4">
          <h1 className="text-xl font-bold text-foreground">📝 {title}</h1>
          <p className="text-sm text-muted-foreground mt-1">{desc}</p>
        </div>
        <AdBanner slot="blog-top" />
        {blogPosts.map((article, i) => (
          <Link key={article.slug} to={`/مقالات/${article.slug}`}
            className="block rounded-2xl bg-card border p-4 hover:border-primary/30 transition-all active:scale-[0.99] animate-fade-up"
            style={{ animationDelay: `${i * 0.05}s` }}>
            <div className="flex items-start gap-3">
              <span className="text-3xl">{article.image}</span>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-1 flex-wrap">
                  <span className="text-[10px] px-2 py-0.5 rounded-full bg-primary/10 text-primary font-medium">
                    <Tag className="w-2.5 h-2.5 inline me-0.5" />{article.category[displayLang]}
                  </span>
                  <span className="text-[10px] text-muted-foreground flex items-center gap-0.5">
                    <Clock className="w-2.5 h-2.5" /> {article.readTime}
                  </span>
                </div>
                <h2 className="font-bold text-sm text-foreground line-clamp-2">{article.title[lang]}</h2>
                <p className="text-xs text-muted-foreground mt-1 line-clamp-2">{article.excerpt[lang]}</p>
                <div className="flex items-center gap-1 mt-2 text-primary text-xs font-medium">
                  {lang === "ar" ? "اقرأ المزيد" : lang === "fr" ? "Lire la suite" : "Read more"}<span className="sr-only">: {article.title[lang]}</span> <ArrowRight className="w-3 h-3" />
                </div>
              </div>
            </div>
          </Link>
        ))}
      </main>
    </div>
  );
};

export default Blog;
