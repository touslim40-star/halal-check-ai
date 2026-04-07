import { useLanguage } from "@/contexts/LanguageContext";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Check, Crown, Zap, Loader2 } from "lucide-react";
import AppHeader from "@/components/AppHeader";
import { Helmet } from "react-helmet-async";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";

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
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [subscribed, setSubscribed] = useState(false);
  const [subscriptionEnd, setSubscriptionEnd] = useState<string | null>(null);
  const [user, setUser] = useState<any>(null);

  useEffect(() => {
    const checkAuth = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      setUser(user);
      if (user) checkSubscription();
    };
    checkAuth();

    const params = new URLSearchParams(window.location.search);
    if (params.get("success") === "true") {
      toast.success(lang === "ar" ? "تم الاشتراك بنجاح! 🎉" : "Subscription successful! 🎉");
      setTimeout(() => checkSubscription(), 2000);
    }
  }, []);

  const checkSubscription = async () => {
    try {
      const { data, error } = await supabase.functions.invoke("check-subscription");
      if (!error && data) {
        setSubscribed(data.subscribed);
        setSubscriptionEnd(data.subscription_end);
      }
    } catch (e) {
      console.error("Check subscription error:", e);
    }
  };

  const handleSubscribe = async () => {
    if (!user) {
      toast.info(lang === "ar" ? "يجب تسجيل الدخول أولاً" : "Please login first");
      navigate("/تسجيل-الدخول");
      return;
    }

    setLoading(true);
    try {
      const { data, error } = await supabase.functions.invoke("create-checkout");
      if (error) throw error;
      if (data?.url) {
        window.open(data.url, "_blank");
      }
    } catch (e: any) {
      toast.error(e.message || "Error");
    } finally {
      setLoading(false);
    }
  };

  const handleManage = async () => {
    setLoading(true);
    try {
      const { data, error } = await supabase.functions.invoke("customer-portal");
      if (error) throw error;
      if (data?.url) {
        window.open(data.url, "_blank");
      }
    } catch (e: any) {
      toast.error(e.message || "Error");
    } finally {
      setLoading(false);
    }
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
          {subscribed && (
            <Badge className="mt-2 bg-green-500 text-white">
              {lang === "ar" ? "✅ أنت مشترك Premium" : "✅ You are Premium"}
            </Badge>
          )}
        </div>

        <div className="grid md:grid-cols-2 gap-6">
          {/* Free */}
          <Card className={`border-2 ${!subscribed ? "border-primary" : ""}`}>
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
              <Button variant="outline" className="w-full mt-6" onClick={() => navigate("/")}>
                {lang === "ar" ? "ابدأ مجاناً" : "Start Free"}
              </Button>
            </CardContent>
          </Card>

          {/* Premium */}
          <Card className={`border-2 relative overflow-hidden ${subscribed ? "border-green-500" : "border-primary"}`}>
            <div className="absolute top-0 end-0">
              <Badge className="rounded-none rounded-es-lg px-3 py-1 bg-primary">
                {subscribed
                  ? (lang === "ar" ? "خطتك الحالية" : "Your Plan")
                  : (lang === "ar" ? "الأفضل" : "Best Value")}
              </Badge>
            </div>
            <CardHeader className="text-center">
              <Crown className="h-10 w-10 mx-auto text-yellow-500 mb-2" />
              <CardTitle className="text-xl">{lang === "ar" ? "بريميوم" : "Premium"}</CardTitle>
              <div className="text-3xl font-bold mt-2">
                $1<span className="text-base font-normal text-muted-foreground">/{lang === "ar" ? "شهر" : "mo"}</span>
              </div>
              <p className="text-sm text-muted-foreground">{lang === "ar" ? "كل المميزات" : "All features"}</p>
              {subscriptionEnd && (
                <p className="text-xs text-green-600 mt-1">
                  {lang === "ar" ? "ينتهي في: " : "Ends: "}{new Date(subscriptionEnd).toLocaleDateString()}
                </p>
              )}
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
              {subscribed ? (
                <Button className="w-full mt-6 gap-2" variant="outline" onClick={handleManage} disabled={loading}>
                  {loading && <Loader2 className="h-4 w-4 animate-spin" />}
                  {lang === "ar" ? "إدارة الاشتراك" : "Manage Subscription"}
                </Button>
              ) : (
                <Button className="w-full mt-6 gap-2" onClick={handleSubscribe} disabled={loading}>
                  {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Crown className="h-4 w-4" />}
                  {lang === "ar" ? "اشترك الآن - $1/شهر" : "Subscribe - $1/mo"}
                </Button>
              )}
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  );
};

export default Pricing;
