import { useParams, Link, useNavigate } from "react-router-dom";
import AppHeader from "@/components/AppHeader";
import { useLanguage } from "@/contexts/LanguageContext";
import { blogPosts } from "./Blog";
import { ArrowLeft, Calendar, Clock, Tag, ArrowRight, Scan } from "lucide-react";
import { Helmet } from "react-helmet-async";
import AdBanner from "@/components/AdBanner";

const blogContent: Record<string, { ar: string; fr: string; en: string }> = {
  "مكونات-خطيرة": {
    ar: "أخطر 10 مكونات في المنتجات الغذائية:\n\n1. E471 - أحادي وثنائي الجليسريد: مستحلب قد يكون مشتقاً من شحم الخنزير.\n\n2. E120 - الكارمين: صبغة حمراء تُستخرج من حشرات القرمز.\n\n3. E441 - الجيلاتين: أكثر من 95% مصدره الخنزير.\n\n4. E904 - الشيلاك: من إفرازات حشرة اللك.\n\n5. E542 - فوسفات العظام: من عظام الحيوانات.\n\n6. الكحول المخفي في النكهات.\n\n7. الشحوم الحيوانية في البسكويت.\n\n8. E631 - محسن نكهة من اللحوم.\n\n9. L-Cysteine (E920) من شعر الإنسان.\n\n10. الأنفحة في صناعة الجبن.\n\nاستخدم HalalCheck AI لفحص أي منتج قبل شرائه!",
    fr: "Les 10 ingrédients les plus dangereux: E471, E120, E441, E904, E542, alcool caché, graisses animales, E631, L-Cystéine, présure. Utilisez HalalCheck AI!",
    en: "Top 10 dangerous ingredients: E471, E120, E441, E904, E542, hidden alcohol, animal fats, E631, L-Cysteine, rennet. Use HalalCheck AI!"
  },
  "قراءة-الملصقات": {
    ar: "كيف تقرأ ملصقات المنتجات:\n\n1. المكونات مرتبة من الأكثر إلى الأقل وزناً.\n\n2. أرقام E-Numbers: E100-E199 ملونات، E200-E299 حافظة، E400-E499 مستحلبات.\n\n3. احذر من: 'نكهات طبيعية' و'مستحلب' و'جيلاتين' بدون تحديد.\n\n4. ابحث عن شعارات هيئات الحلال.\n\nالأسهل: صوّر المنتج بتطبيق HalalCheck AI!",
    fr: "Comment lire les étiquettes: ordre des ingrédients, E-Numbers, mentions à surveiller. Utilisez HalalCheck AI!",
    en: "How to read labels: ingredient order, E-Numbers, phrases to watch. Use HalalCheck AI!"
  },
  "بدائل-حلال": {
    ar: "أفضل البدائل الحلال:\n\nبدائل الجيلاتين: أجار أجار، بكتين (E440)، كاراجينان (E407).\n\nبدائل E471: ليسيثين الصويا (E322)، صمغ الزانثان.\n\nبدائل الكارمين: بيتا كاروتين (E160a)، بنجر أحمر (E162).\n\nاستخدم HalalCheck AI لفحص أي بديل!",
    fr: "Alternatives halal: agar-agar, pectine, lécithine de soja. Vérifiez avec HalalCheck AI!",
    en: "Halal alternatives: agar-agar, pectin, soy lecithin. Check with HalalCheck AI!"
  },
  "هل-e471-حلال-ام-حرام": {
    ar: "E471 (أحادي وثنائي الجليسريد) من أكثر المضافات إثارة للجدل.\n\nالمشكلة: يمكن أن يكون من مصدر نباتي (زيت النخيل) أو حيواني (شحم الخنزير).\n\nالملصقات لا توضح المصدر عادةً.\n\nالحل: ابحث عن شهادة حلال أو استخدم HalalCheck AI.\n\nالبدائل: ليسيثين الصويا (E322)، صمغ الزانثان.",
    fr: "E471 peut être d'origine végétale ou animale. Vérifiez avec HalalCheck AI!",
    en: "E471 can be plant or animal-based. Check with HalalCheck AI!"
  },
  "الجيلاتين-الحقيقة": {
    ar: "95% من الجيلاتين التجاري مصدره الخنزير.\n\nيوجد في: حلويات Haribo، الزبادي، الكبسولات الدوائية، الجيلي.\n\nبدائل حلال: أجار أجار، بكتين، كاراجينان، جيلاتين السمك.\n\nابحث عن 'جيلاتين حلال' أو 'جيلاتين بقري' على العبوة.",
    fr: "95% de la gélatine vient du porc. Alternatives: agar-agar, pectine, gélatine de poisson.",
    en: "95% of gelatin is from pork. Alternatives: agar-agar, pectin, fish gelatin."
  },
  "خداع-تسويقي": {
    ar: "5 حيل تسويقية:\n\n1. 'طبيعي 100%': لا تعني حلال.\n\n2. 'بدون مواد حافظة': قد يحتوي مكونات حيوانية.\n\n3. 'صحي': قد يكون مليئاً بالسكر.\n\n4. 'نكهة طبيعية': قد تحتوي كحول.\n\n5. 'عضوي': لا علاقة له بالحلال.\n\nHalalCheck AI يكشف هذه الحيل فوراً!",
    fr: "5 pièges marketing: 'naturel', 'sans conservateurs', 'sain', 'arôme naturel', 'bio'. HalalCheck AI détecte tout!",
    en: "5 marketing tricks: 'natural', 'preservative-free', 'healthy', 'natural flavor', 'organic'. HalalCheck AI detects them!"
  },
  "e-numbers-الدليل-الشامل": {
    ar: "أرقام E هي رموز المضافات الغذائية:\n\nE100-E199: ملونات\nE200-E299: مواد حافظة\nE300-E399: مضادات أكسدة\nE400-E499: مستحلبات ومثبتات\n\nليست كل أرقام E ضارة. E100 (كركمين) و E330 (حمض الستريك) حلال وآمنة تماماً.\n\nالمشبوهة: E471, E322\nالحرام: E120, E441, E904",
    fr: "E-numbers: E100-E199 colorants, E200-E299 conservateurs, E400-E499 émulsifiants. Pas tous nocifs!",
    en: "E-numbers: E100-E199 colorants, E200-E299 preservatives, E400-E499 emulsifiers. Not all harmful!"
  }
};

const BlogPost = () => {
  const { slug } = useParams<{ slug: string }>();
  const { lang } = useLanguage();
  const displayLang = lang === "ar" || lang === "fr" ? lang : "en";
  const navigate = useNavigate();

  const post = blogPosts.find((p) => p.slug === slug);
  const content = slug ? blogContent[slug]?.[displayLang] : undefined;

  if (!post) {
    return (
      <div className="min-h-screen bg-background">
        <AppHeader />
        <main className="container max-w-lg py-12 text-center">
          <p className="text-muted-foreground">{lang === "ar" ? "المقال غير موجود" : "Article not found"}</p>
          <Link to="/مقالات" className="text-primary underline mt-4 block">←</Link>
        </main>
      </div>
    );
  }

  const text = content || post.excerpt[lang];
  const related = blogPosts.filter(a => a.slug !== slug).slice(0, 3);

  const url = `https://halal-check-insight.lovable.app/مقالات/${post.slug}`;
  const articleJsonLd = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: post.title[lang],
    description: post.excerpt[lang],
    datePublished: post.date,
    dateModified: post.date,
    author: { "@type": "Organization", name: "HalalCheck AI" },
    publisher: {
      "@type": "Organization",
      name: "HalalCheck AI",
      logo: { "@type": "ImageObject", url: "https://halal-check-insight.lovable.app/icons/icon-512.png" },
    },
    mainEntityOfPage: url,
    inLanguage: lang,
  };
  return (
    <div className="min-h-screen bg-background transition-colors">
      <Helmet>
        <title>{post.title[lang]} | HalalCheck AI</title>
        <meta name="description" content={post.excerpt[lang]} />
        <link rel="canonical" href={url} />
        <meta property="og:title" content={post.title[lang]} />
        <meta property="og:description" content={post.excerpt[lang]} />
        <meta property="og:url" content={url} />
        <meta property="og:type" content="article" />
        <meta property="article:published_time" content={post.date} />
        <meta property="article:section" content={post.category[lang]} />
        <script type="application/ld+json">{JSON.stringify(articleJsonLd)}</script>
      </Helmet>
      <AppHeader />
      <main className="container max-w-lg pb-20 pt-6 space-y-4">
        <button onClick={() => navigate("/مقالات")} className="flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground">
          <ArrowLeft className="w-4 h-4" />
          {lang === "ar" ? "المقالات" : "Articles"}
        </button>

        <div>
          <div className="flex items-center gap-2 mb-2 flex-wrap">
            <span className="text-[10px] px-2 py-0.5 rounded-full bg-primary/10 text-primary font-medium">
              <Tag className="w-2.5 h-2.5 inline me-0.5" />{post.category[lang]}
            </span>
            <span className="text-[10px] text-muted-foreground flex items-center gap-0.5">
              <Clock className="w-2.5 h-2.5" /> {post.readTime}
            </span>
            <span className="text-[10px] text-muted-foreground flex items-center gap-0.5">
              <Calendar className="w-2.5 h-2.5" /> {post.date}
            </span>
          </div>
          <h1 className="text-xl font-bold text-foreground">{post.title[lang]}</h1>
        </div>

        <AdBanner slot="article-top" />

        <div className="rounded-2xl bg-card border p-4">
          {text.split("\n\n").map((para, i) => (
            <p key={i} className="text-sm text-muted-foreground leading-relaxed mb-3"
              dangerouslySetInnerHTML={{ __html: para.replace(/\*\*(.*?)\*\*/g, '<strong class="text-foreground">$1</strong>') }} />
          ))}
        </div>

        <div className="rounded-2xl bg-gradient-to-br from-primary/10 to-primary/5 border border-primary/20 p-4 text-center">
          <Scan className="w-8 h-8 text-primary mx-auto mb-2" />
          <p className="font-bold text-sm text-foreground mb-2">
            {lang === "ar" ? "افحص منتجك الآن" : lang === "fr" ? "Vérifiez votre produit" : "Check your product now"}
          </p>
          <button onClick={() => navigate("/")}
            className="px-6 py-2.5 rounded-xl bg-primary text-primary-foreground font-bold text-sm hover:bg-primary/90 active:scale-[0.97] transition-all">
            {lang === "ar" ? "ابدأ الفحص →" : lang === "fr" ? "Commencer →" : "Start Scanning →"}
          </button>
        </div>

        {related.length > 0 && (
          <div className="space-y-2">
            <h3 className="font-bold text-sm text-foreground">
              {lang === "ar" ? "مقالات ذات صلة" : lang === "fr" ? "Articles connexes" : "Related Articles"}
            </h3>
            {related.map(a => (
              <Link key={a.slug} to={`/مقالات/${a.slug}`} className="block rounded-xl bg-card border p-3 hover:border-primary/30 transition-all">
                <div className="flex items-center gap-2">
                  <span className="text-xl">{a.image}</span>
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-bold text-foreground line-clamp-1">{a.title[lang]}</p>
                    <p className="text-[11px] text-muted-foreground line-clamp-1">{a.excerpt[lang]}</p>
                  </div>
                  <ArrowRight className="w-4 h-4 text-primary shrink-0" />
                </div>
              </Link>
            ))}
          </div>
        )}
      </main>
    </div>
  );
};

export default BlogPost;
