import { Link } from "react-router-dom";
import AppHeader from "@/components/AppHeader";
import { useLanguage } from "@/contexts/LanguageContext";
import { Calendar, ArrowLeft } from "lucide-react";
import { Helmet } from "react-helmet-async";

export interface BlogPost {
  slug: string;
  title: { ar: string; fr: string; en: string };
  excerpt: { ar: string; fr: string; en: string };
  date: string;
  category: string;
}

export const blogPosts: BlogPost[] = [
  {
    slug: "اخطر-5-مكونات",
    title: { ar: "أخطر 5 مكونات في المنتجات الغذائية", fr: "5 ingrédients les plus dangereux", en: "5 Most Dangerous Food Ingredients" },
    excerpt: { ar: "تعرف على المكونات التي يجب أن تحذر منها في طعامك اليومي", fr: "Découvrez les ingrédients à éviter dans votre alimentation", en: "Learn about ingredients you should avoid in your daily food" },
    date: "2025-01-15",
    category: "تحذيرات"
  },
  {
    slug: "كيف-تقرأ-الملصقات",
    title: { ar: "كيف تقرأ ملصقات المنتجات بشكل صحيح", fr: "Comment lire correctement les étiquettes", en: "How to Read Product Labels Correctly" },
    excerpt: { ar: "دليل شامل لفهم ملصقات المنتجات الغذائية وتحديد المكونات الآمنة", fr: "Guide complet pour comprendre les étiquettes alimentaires", en: "Complete guide to understanding food product labels" },
    date: "2025-01-10",
    category: "تعليم"
  },
  {
    slug: "بدائل-حلال-للجيلاتين",
    title: { ar: "بدائل حلال للجيلاتين في الطبخ", fr: "Alternatives halal à la gélatine en cuisine", en: "Halal Alternatives to Gelatin in Cooking" },
    excerpt: { ar: "اكتشف بدائل طبيعية وحلال يمكنك استخدامها بدلاً من الجيلاتين الحيواني", fr: "Découvrez des alternatives naturelles et halal à la gélatine animale", en: "Discover natural halal alternatives to animal gelatin" },
    date: "2025-01-05",
    category: "نصائح"
  },
  {
    slug: "e-numbers-الدليل-الشامل",
    title: { ar: "E-Numbers: الدليل الشامل للمضافات الغذائية", fr: "E-Numbers : Guide complet des additifs alimentaires", en: "E-Numbers: Complete Guide to Food Additives" },
    excerpt: { ar: "كل ما تحتاج معرفته عن أرقام E والمضافات الغذائية وحكمها الشرعي", fr: "Tout ce que vous devez savoir sur les E-numbers et leur statut halal", en: "Everything you need to know about E-numbers and their halal status" },
    date: "2024-12-28",
    category: "دليل"
  },
];

const Blog = () => {
  const { lang } = useLanguage();
  const isAr = lang === "ar";
  const isFr = lang === "fr";
  const title = isAr ? "مقالات ومدونة" : isFr ? "Articles et Blog" : "Articles & Blog";

  return (
    <div className="min-h-screen bg-background">
      <Helmet>
        <title>{title} | HalalCheck AI</title>
        <meta name="description" content={isAr ? "مقالات تعليمية عن الحلال والمكونات الغذائية والتغذية الصحية" : "Educational articles about halal, food ingredients, and healthy nutrition"} />
      </Helmet>
      <AppHeader />
      <main className="container max-w-lg pb-24 pt-6 space-y-5">
        <h1 className="text-xl font-bold text-foreground text-center">📝 {title}</h1>
        <div className="space-y-4">
          {blogPosts.map((post) => (
            <Link key={post.slug} to={`/مقالات/${post.slug}`} className="block rounded-2xl bg-card border p-5 hover:border-primary/30 transition-colors">
              <span className="text-[10px] font-bold text-primary bg-primary/10 px-2 py-0.5 rounded-full">{post.category}</span>
              <h2 className="font-bold text-foreground mt-2 text-sm">{post.title[lang]}</h2>
              <p className="text-xs text-muted-foreground mt-1 leading-relaxed">{post.excerpt[lang]}</p>
              <div className="flex items-center gap-1 mt-3 text-[10px] text-muted-foreground">
                <Calendar className="w-3 h-3" />
                <span>{post.date}</span>
              </div>
            </Link>
          ))}
        </div>
      </main>
    </div>
  );
};

export default Blog;
