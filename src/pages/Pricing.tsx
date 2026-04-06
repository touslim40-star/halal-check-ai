import { useLanguage } from "@/contexts/LanguageContext";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Check, Crown, Zap } from "lucide-react";
import AppHeader from "@/components/AppHeader";
import { Helmet } from "react-helmet-async";
import { toast } from "sonner";

const freeFeatures = [
  { ar: "فحص 5 منتجات يومياً", en: "5 scans per day" },
  { ar: "نتائج أساسية", en: "Basic results" },
  { ar: "قاعدة بيانات عالمية", en: "Global database" },
  { ar: "محرك بحث سريع", en: "Fast search" },
  { ar: "مكتبة المكونات", en: "Ingredients library" },
  { ar: "مشاركة النتائج", en: "Share results" },
  { ar: "دعم متعدد اللغات", en: "Multi-language" },
];

const premiumFeatures = [
  { ar: "🚀 فحص غير محدود", en: "🚀 Unlimited scans" },
  { ar: "⚡ سرعة فائقة في التحليل", en: "⚡ Ultra-fast analysis" },
  { ar: "🧠 دقة أعلى باستخدام AI متطور", en: "🧠 Higher AI accuracy" },
  { ar: "📊 نتائج مفصلة مع شرح كامل", en: "📊 Detailed results" },
  { ar: "📈 نسبة الثقة لكل نتيجة", en: "📈 Confidence scores" },
  { ar: "🔍 كشف المكونات المشبوهة بدقة", en: "🔍 Suspicious detection" },
  { ar: "📜 سجل كامل غير محدود", en: "📜 Unlimited history" },
  { ar: "❤️ حفظ بدون حدود", en: "❤️ Unlimited favorites" },
  { ar: "🔔 تنبيهات ذكية", en: "🔔 Smart alerts" },
  { ar: "🚫 بدون إعلانات", en: "🚫 No ads" },
  { ar: "☁️ مزامنة عبر الأجهزة", en: "☁️ Cross-device sync" },
  { ar: "🎯 اقتراح بدائل حلال", en: "🎯 Halal alternatives" },
  { ar: "🧾 تقارير PDF", en: "🧾 PDF reports" },
  { ar: "📦 فحص الباركود فائق السرعة", en: "📦 Fast barcode scan" },
  { ar: "🏆 أولوية في السيرفر", en: "🏆 Server priority" },
  { ar: "🔥 الوصول المبكر للميزات", en: "🔥 Early access" },
];

const Pricing = () => {
  const { lang } = useLanguage();

  const handleSubscribe = () => {
    toast.info(lang === "ar" ? "قريباً! سيتم تفعيل الدفع" : "Coming soon! Payment will be enabled");
  };

  return (
    <div className="min-h-screen bg-background">
      <Helmet>
        <title>{lang === "ar" ? "الاشتراك المميز - HalalCheck AI" : "Premium - HalalCheck AI"}</title>
      </Helmet>
      <AppHeader />
      <main className="container max-w-4xl py-8 px-4 pb-24">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold mb-2">
            {lang === "ar" ? "اختر خطتك" : "Choose Your Plan"}
          </h1>
          <p className="text-muted-foreground">
            {lang === "ar" ? "ابدأ مجاناً أو احصل على كل المميزات" : "Start free or get all features"}
          </p>
        </div>

        <div className="grid md:grid-cols-2 gap-6">
          {/* Free */}
          <Card className="border-2">
            <CardHeader className="text-center">
              <Zap className="h-10 w-10 mx-auto text-primary mb-2" />
              <CardTitle className="text-xl">{lang === "ar" ? "مجاني" : "Free"}</CardTitle>
              <div className="text-3xl font-bold mt-2">$0</div>
              <p className="text-sm text-muted-foreground">{lang === "ar" ? "للأبد" : "Forever"}</p>
            </CardHeader>
            <CardContent>
              <ul className="space-y-3">
                {freeFeatures.map((f, i) => (
                  <li key={i} className="flex items-center gap-2 text-sm">
                    <Check className="h-4 w-4 text-primary flex-shrink-0" />
                    {lang === "ar" ? f.ar : f.en}
                  </li>
                ))}
              </ul>
              <Button variant="outline" className="w-full mt-6" onClick={() => window.location.href = "/"}>
                {lang === "ar" ? "ابدأ مجاناً" : "Start Free"}
              </Button>
            </CardContent>
          </Card>

          {/* Premium */}
          <Card className="border-2 border-primary relative overflow-hidden">
            <div className="absolute top-0 end-0">
              <Badge className="rounded-none rounded-es-lg px-3 py-1 bg-primary">
                {lang === "ar" ? "الأفضل" : "Best Value"}
              </Badge>
            </div>
            <CardHeader className="text-center">
              <Crown className="h-10 w-10 mx-auto text-yellow-500 mb-2" />
              <CardTitle className="text-xl">{lang === "ar" ? "بريميوم" : "Premium"}</CardTitle>
              <div className="text-3xl font-bold mt-2">
                $1<span className="text-base font-normal text-muted-foreground">/{lang === "ar" ? "شهر" : "mo"}</span>
              </div>
              <p className="text-sm text-muted-foreground">{lang === "ar" ? "كل المميزات" : "All features"}</p>
            </CardHeader>
            <CardContent>
              <ul className="space-y-2">
                {premiumFeatures.map((f, i) => (
                  <li key={i} className="flex items-center gap-2 text-sm">
                    <Check className="h-4 w-4 text-primary flex-shrink-0" />
                    {lang === "ar" ? f.ar : f.en}
                  </li>
                ))}
              </ul>
              <Button className="w-full mt-6 gap-2" onClick={handleSubscribe}>
                <Crown className="h-4 w-4" />
                {lang === "ar" ? "اشترك الآن - $1/شهر" : "Subscribe - $1/mo"}
              </Button>
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  );
};

export default Pricing;
