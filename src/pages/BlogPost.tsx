import { useParams, Link } from "react-router-dom";
import AppHeader from "@/components/AppHeader";
import { useLanguage } from "@/contexts/LanguageContext";
import { blogPosts } from "./Blog";
import { ArrowLeft } from "lucide-react";
import { Helmet } from "react-helmet-async";

const blogContent: Record<string, { ar: string; fr: string; en: string }> = {
  "اخطر-5-مكونات": {
    ar: "1. **E120 (كارمين)**: صبغة حمراء من حشرة القرمز - حرام.\n\n2. **E471 (أحادي الجليسريد)**: قد يكون من شحم الخنزير - مشبوه.\n\n3. **E441 (جيلاتين)**: غالباً من الخنزير - حرام إلا إذا كان من مصدر حلال.\n\n4. **E904 (شيلاك)**: من حشرة اللك - حرام عند بعض العلماء.\n\n5. **E542 (فوسفات العظام)**: من عظام الحيوانات - حرام إذا كان من مصدر غير مذكى.\n\nتأكد دائماً من فحص المنتجات قبل شرائها باستخدام HalalCheck AI.",
    fr: "1. **E120 (Carmin)**: Colorant rouge d'insecte - haram.\n\n2. **E471**: Peut provenir de graisse de porc - suspect.\n\n3. **E441 (Gélatine)**: Souvent de porc - haram sauf source halal.\n\n4. **E904 (Shellac)**: D'insecte - haram selon certains savants.\n\n5. **E542 (Phosphate d'os)**: D'os d'animaux - haram si non halal.",
    en: "1. **E120 (Carmine)**: Red dye from insects - haram.\n\n2. **E471**: May come from pork fat - suspicious.\n\n3. **E441 (Gelatin)**: Often from pork - haram unless halal source.\n\n4. **E904 (Shellac)**: From insects - haram according to some scholars.\n\n5. **E542 (Bone Phosphate)**: From animal bones - haram if not halal-sourced."
  },
  "كيف-تقرأ-الملصقات": {
    ar: "**الخطوة 1**: ابحث عن قائمة المكونات على العبوة.\n\n**الخطوة 2**: تحقق من أرقام E المشبوهة مثل E471 و E120.\n\n**الخطوة 3**: ابحث عن شهادة حلال معتمدة.\n\n**الخطوة 4**: استخدم HalalCheck AI لتحليل سريع ودقيق.\n\n**نصيحة**: كلمات مثل 'طبيعي' و'صحي' لا تعني بالضرورة حلال!",
    fr: "**Étape 1**: Trouvez la liste des ingrédients sur l'emballage.\n\n**Étape 2**: Vérifiez les E-numbers suspects comme E471 et E120.\n\n**Étape 3**: Cherchez une certification halal reconnue.\n\n**Étape 4**: Utilisez HalalCheck AI pour une analyse rapide.\n\n**Conseil**: Les mots 'naturel' et 'sain' ne signifient pas halal !",
    en: "**Step 1**: Find the ingredients list on the package.\n\n**Step 2**: Check for suspicious E-numbers like E471 and E120.\n\n**Step 3**: Look for certified halal labels.\n\n**Step 4**: Use HalalCheck AI for quick analysis.\n\n**Tip**: Words like 'natural' and 'healthy' don't necessarily mean halal!"
  },
  "بدائل-حلال-للجيلاتين": {
    ar: "**أجار أجار**: بديل نباتي من الأعشاب البحرية، مثالي للحلويات.\n\n**بكتين (E440)**: من الفواكه، يُستخدم في المربيات والجيلي.\n\n**كاراجينان (E407)**: من الأعشاب البحرية، يُستخدم في منتجات الألبان.\n\n**جيلاتين السمك**: بديل حلال مباشر للجيلاتين الحيواني.\n\n**نشا الذرة**: مُكثّف طبيعي للصلصات والحساء.",
    fr: "**Agar-agar**: Alternative végétale d'algues marines.\n\n**Pectine (E440)**: Des fruits, utilisée dans les confitures.\n\n**Carraghénane (E407)**: D'algues, utilisé dans les produits laitiers.\n\n**Gélatine de poisson**: Alternative halal directe.\n\n**Amidon de maïs**: Épaississant naturel.",
    en: "**Agar-agar**: Plant-based alternative from seaweed.\n\n**Pectin (E440)**: From fruits, used in jams and jelly.\n\n**Carrageenan (E407)**: From seaweed, used in dairy products.\n\n**Fish gelatin**: Direct halal alternative.\n\n**Cornstarch**: Natural thickener for sauces and soups."
  },
  "e-numbers-الدليل-الشامل": {
    ar: "**ما هي أرقام E؟** هي رموز تُعطى للمضافات الغذائية المعتمدة في الاتحاد الأوروبي.\n\n**E100-E199**: ملونات غذائية\n**E200-E299**: مواد حافظة\n**E300-E399**: مضادات أكسدة ومنظمات حموضة\n**E400-E499**: مستحلبات ومثبتات\n**E500-E599**: منظمات حموضة ومواد مضادة للتكتل\n\n**القاعدة الذهبية**: ليست كل أرقام E ضارة أو حرام. الكثير منها آمن وحلال تماماً مثل E100 (كركمين) و E330 (حمض الستريك).",
    fr: "**Que sont les E-numbers ?** Codes attribués aux additifs alimentaires approuvés par l'UE.\n\n**E100-E199**: Colorants\n**E200-E299**: Conservateurs\n**E300-E399**: Antioxydants\n**E400-E499**: Émulsifiants\n\n**Règle d'or**: Tous les E-numbers ne sont pas nocifs. Beaucoup sont sûrs et halal comme E100 et E330.",
    en: "**What are E-numbers?** Codes given to EU-approved food additives.\n\n**E100-E199**: Colorants\n**E200-E299**: Preservatives\n**E300-E399**: Antioxidants\n**E400-E499**: Emulsifiers\n\n**Golden rule**: Not all E-numbers are harmful. Many are safe and halal like E100 (curcumin) and E330 (citric acid)."
  }
};

const BlogPost = () => {
  const { slug } = useParams<{ slug: string }>();
  const { lang } = useLanguage();
  const isAr = lang === "ar";

  const post = blogPosts.find((p) => p.slug === slug);
  const content = slug ? blogContent[slug] : undefined;

  if (!post || !content) {
    return (
      <div className="min-h-screen bg-background">
        <AppHeader />
        <main className="container max-w-lg py-12 text-center">
          <p className="text-muted-foreground">{isAr ? "المقال غير موجود" : "Article not found"}</p>
          <Link to="/مقالات" className="text-primary underline mt-4 block">{isAr ? "العودة للمقالات" : "Back to articles"}</Link>
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <Helmet>
        <title>{post.title[lang]} | HalalCheck AI</title>
        <meta name="description" content={post.excerpt[lang]} />
      </Helmet>
      <AppHeader />
      <main className="container max-w-lg pb-24 pt-6 space-y-5">
        <Link to="/مقالات" className="inline-flex items-center gap-1 text-sm text-primary hover:underline">
          <ArrowLeft className="w-4 h-4" />
          {isAr ? "المقالات" : lang === "fr" ? "Articles" : "Articles"}
        </Link>
        <h1 className="text-lg font-bold text-foreground">{post.title[lang]}</h1>
        <div className="rounded-2xl bg-card border p-5 prose prose-sm max-w-none">
          {content[lang].split("\n\n").map((para, i) => (
            <p key={i} className="text-sm text-muted-foreground leading-relaxed mb-3" dangerouslySetInnerHTML={{ __html: para.replace(/\*\*(.*?)\*\*/g, '<strong class="text-foreground">$1</strong>') }} />
          ))}
        </div>
        <div className="rounded-2xl bg-primary/10 border border-primary/20 p-5 text-center">
          <Link to="/" className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-primary text-primary-foreground font-bold text-sm">
            {isAr ? "افحص منتجك الآن" : lang === "fr" ? "Vérifiez votre produit" : "Check your product now"}
          </Link>
        </div>
      </main>
    </div>
  );
};

export default BlogPost;
