import { useLanguage } from "@/contexts/LanguageContext";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Check, Crown, Zap, Loader2, Sparkles } from "lucide-react";
import AppHeader from "@/components/AppHeader";
import { Helmet } from "react-helmet-async";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { TIERS } from "@/lib/pricing";

type Plan = {
  id: string;
  icon: any;
  iconColor: string;
  name: { ar: string; en: string };
  price: string;
  period: { ar: string; en: string };
  badge?: { ar: string; en: string };
  features: ReadonlyArray<{ ar: string; en: string }>;
};

const plans: ReadonlyArray<Plan> = [
  {
    id: "free",
    icon: Zap,
    iconColor: "text-primary",
    name: { ar: "مجاني", en: "Free" },
    price: "$0",
    period: { ar: "للأبد", en: "Forever" },
    features: [
      { ar: "5 فحوصات يومياً", en: "5 scans/day" },
      { ar: "نتائج أساسية", en: "Basic results" },
      { ar: "قاعدة بيانات عالمية", en: "Global database" },
      { ar: "مكتبة المكونات", en: "Ingredients library" },
      { ar: "مع إعلانات", en: "With ads" },
    ],
  },
  {
    id: "premium",
    icon: Crown,
    iconColor: "text-yellow-500",
    name: { ar: "بريميوم", en: "Premium" },
    price: "$9.99",
    period: { ar: "/سنة", en: "/year" },
    badge: { ar: "الأكثر شعبية", en: "Most Popular" },
    features: [
      { ar: "🚀 فحص غير محدود", en: "🚀 Unlimited scans" },
      { ar: "🧠 تحليل AI متطور", en: "🧠 Advanced AI" },
      { ar: "📊 نتائج مفصلة", en: "📊 Detailed results" },
      { ar: "📜 سجل كامل", en: "📜 Full history" },
      { ar: "❤️ حفظ غير محدود", en: "❤️ Unlimited favorites" },
      { ar: "🚫 بدون إعلانات", en: "🚫 No ads" },
      { ar: "🎨 ثيمات مميزة", en: "🎨 Premium themes" },
      { ar: "🔥 الوصول المبكر", en: "🔥 Early access" },
    ],
  },
  {
    id: "vip",
    icon: Sparkles,
    iconColor: "text-purple-500",
    name: { ar: "VIP", en: "VIP" },
    price: "$29.99",
    period: { ar: "/سنة", en: "/year" },
    badge: { ar: "الأفضل", en: "Best Value" },
    features: [
      { ar: "✨ كل مميزات Premium", en: "✨ All Premium features" },
      { ar: "🤖 مساعد AI شخصي", en: "🤖 Personal AI assistant" },
      { ar: "📈 تقارير متقدمة", en: "📈 Advanced reports" },
      { ar: "🏆 شارة VIP", en: "🏆 VIP badge" },
      { ar: "⚡ دعم فوري", en: "⚡ Priority support" },
      { ar: "🎁 محتوى حصري", en: "🎁 Exclusive content" },
      { ar: "📦 تنزيل تقارير PDF", en: "📦 PDF reports" },
      { ar: "🌟 ميزات حصرية مبكرة", en: "🌟 Beta features" },
    ],
  },
];

const Pricing = () => {
  const { lang } = useLanguage();
  const navigate = useNavigate();
  const [loading, setLoading] = useState<string | null>(null);
  const [currentTier, setCurrentTier] = useState<string>("free");
  const [subscriptionEnd, setSubscriptionEnd] = useState<string | null>(null);
  const [user, setUser] = useState<any>(null);

  const msg = (ar: string, fr: string, en: string) => (lang === "ar" ? ar : lang === "fr" ? fr : en);

  useEffect(() => {
    (async () => {
      const { data: { user } } = await supabase.auth.getUser();
      setUser(user);
      if (user) checkSubscription();
    })();
    const params = new URLSearchParams(window.location.search);
    if (params.get("success") === "true") {
      toast.success(msg("تم الاشتراك بنجاح! 🎉", "Abonnement activé ! 🎉", "Subscription activated! 🎉"));
      // Poll until the provider confirms activation, so the tier is never shown stale.
      let tries = 0;
      const poll = setInterval(async () => {
        tries++;
        const tier = await checkSubscription();
        if ((tier && tier !== "free") || tries >= 6) clearInterval(poll);
      }, 2500);
    }
    if (params.get("canceled") === "true") {
      toast.info(msg("تم إلغاء العملية، لم يتم خصم أي مبلغ", "Paiement annulé, aucun montant débité", "Checkout canceled — you were not charged"));
    }
     
  }, []);

  const checkSubscription = async (): Promise<string | null> => {
    try {
      const { data, error } = await supabase.functions.invoke("check-subscription");
      if (error || !data) return null;
      setCurrentTier(data.tier || "free");
      setSubscriptionEnd(data.subscription_end ?? null);
      return data.tier || "free";
    } catch {
      return null;
    }
  };

  const handleSubscribe = async (tier: string) => {
    if (!user) {
      toast.info(msg("سجّل الدخول أولاً لإتمام الاشتراك", "Connectez-vous d'abord", "Please sign in first"));
      navigate("/تسجيل-الدخول");
      return;
    }
    if (tier === currentTier) {
      toast.info(msg("أنت مشترك بالفعل في هذه الخطة", "Vous avez déjà cette formule", "You're already on this plan"));
      return;
    }
    setLoading(tier);
    try {
      const { data, error } = await supabase.functions.invoke("create-checkout", { body: { tier } });
      if (error) throw error;
      if (!data?.url) throw new Error("no url");
      window.location.assign(data.url);
    } catch {
      toast.error(msg("تعذّر فتح صفحة الدفع، حاول مرة أخرى", "Impossible d'ouvrir le paiement, réessayez", "Couldn't open checkout, please try again"));
    } finally {
      setLoading(null);
    }
  };

  const handleRestore = async () => {
    setLoading("restore");
    const tier = await checkSubscription();
    setLoading(null);
    if (tier && tier !== "free") toast.success(msg("تم استعادة اشتراكك ✅", "Abonnement restauré ✅", "Subscription restored ✅"));
    else toast.info(msg("لا يوجد اشتراك نشط على هذا الحساب", "Aucun abonnement actif", "No active subscription on this account"));
  };

  const handleManage = async () => {
    setLoading("manage");
    try {
      const { data, error } = await supabase.functions.invoke("customer-portal");
      if (error) throw error;
      if (!data?.url) throw new Error("no url");
      window.location.assign(data.url);
    } catch {
      toast.error(msg("تعذّر فتح صفحة إدارة الاشتراك", "Impossible d'ouvrir la gestion de l'abonnement", "Couldn't open the billing portal"));
    } finally {
      setLoading(null);
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <Helmet>
        <title>{lang === "ar" ? "الاشتراكات المميزة - HalalCheck AI" : "Premium Plans - HalalCheck AI"}</title>
        <meta name="description" content={lang === "ar"
          ? "خطط HalalCheck AI المميزة: فحص غير محدود، تحليل متقدم بالذكاء الاصطناعي، بدون إعلانات. ابدأ مجاناً أو ترقَّ إلى Premium بسعر مناسب."
          : "HalalCheck AI premium plans: unlimited scans, advanced AI analysis, ad-free experience. Start free or upgrade to Premium."} />
        <link rel="canonical" href="https://halal-check-insight.lovable.app/الاشتراك" />
        <meta property="og:title" content={lang === "ar" ? "الاشتراكات المميزة - HalalCheck AI" : "Premium Plans - HalalCheck AI"} />
        <meta property="og:description" content={lang === "ar" ? "خطط مميزة لفحص غير محدود وميزات حصرية." : "Premium plans for unlimited scans and exclusive features."} />
        <meta property="og:url" content="https://halal-check-insight.lovable.app/الاشتراك" />
        <meta property="og:type" content="website" />
      </Helmet>
      <AppHeader />
      <main className="container max-w-6xl py-8 px-4 pb-24">
        <div className="text-center mb-8 animate-fade-in">
          <Badge variant="secondary" className="mb-3">{lang === "ar" ? "🌟 خطط احترافية" : "🌟 Pro Plans"}</Badge>
          <h1 className="text-4xl font-bold mb-2 bg-gradient-to-r from-primary to-purple-500 bg-clip-text text-transparent">
            {lang === "ar" ? "اختر خطتك المثالية" : "Choose Your Perfect Plan"}
          </h1>
          <p className="text-muted-foreground">
            {lang === "ar" ? "خطط واضحة ومزايا محددة قبل إتمام الدفع" : "Clear plans and benefits before checkout"}
          </p>
          {currentTier !== "free" && (
            <Badge className="mt-3 bg-green-500 text-white">
              {lang === "ar" ? `✅ أنت ${currentTier === "vip" ? "VIP" : "Premium"} حالياً` : `✅ You are ${currentTier.toUpperCase()}`}
            </Badge>
          )}
        </div>

        <div className="grid md:grid-cols-3 gap-6">
          {plans.map((plan, idx) => {
            const Icon = plan.icon;
            const isCurrent = currentTier === plan.id;
            const isFeatured = plan.id === "premium";
            return (
              <Card
                key={plan.id}
                className={`relative overflow-hidden backdrop-blur-xl border-2 transition-all hover:scale-105 hover:shadow-2xl animate-fade-in ${
                  isCurrent ? "border-green-500 shadow-green-500/20 shadow-xl" :
                  isFeatured ? "border-primary shadow-primary/20 shadow-xl md:scale-105" :
                  "border-border"
                }`}
                style={{ animationDelay: `${idx * 100}ms` }}
              >
                {plan.badge && !isCurrent && (
                  <div className="absolute top-0 end-0">
                    <Badge className="rounded-none rounded-es-lg px-3 py-1 bg-gradient-to-r from-primary to-purple-500">
                      {lang === "ar" ? plan.badge.ar : plan.badge.en}
                    </Badge>
                  </div>
                )}
                {isCurrent && (
                  <div className="absolute top-0 end-0">
                    <Badge className="rounded-none rounded-es-lg px-3 py-1 bg-green-500">
                      {lang === "ar" ? "خطتك" : "Your Plan"}
                    </Badge>
                  </div>
                )}
                <CardHeader className="text-center">
                  <Icon className={`h-12 w-12 mx-auto mb-2 ${plan.iconColor}`} />
                  <CardTitle className="text-2xl">{lang === "ar" ? plan.name.ar : plan.name.en}</CardTitle>
                  <div className="mt-2">
                    <span className="text-4xl font-bold">{plan.price}</span>
                    <span className="text-sm text-muted-foreground">{lang === "ar" ? plan.period.ar : plan.period.en}</span>
                  </div>
                  {subscriptionEnd && isCurrent && (
                    <p className="text-xs text-green-600 mt-1">
                      {lang === "ar" ? "ينتهي: " : "Ends: "}{new Date(subscriptionEnd).toLocaleDateString()}
                    </p>
                  )}
                </CardHeader>
                <CardContent>
                  <ul className="space-y-2 mb-6 min-h-[280px]">
                    {plan.features.map((f, i) => (
                      <li key={i} className="flex items-start gap-2 text-sm">
                        <Check className="h-4 w-4 text-primary flex-shrink-0 mt-0.5" />
                        <span>{lang === "ar" ? f.ar : f.en}</span>
                      </li>
                    ))}
                  </ul>
                  {plan.id === "free" ? (
                    <Button variant="outline" className="w-full" onClick={() => navigate("/")}>
                      {lang === "ar" ? "ابدأ مجاناً" : "Start Free"}
                    </Button>
                  ) : isCurrent ? (
                    <Button variant="outline" className="w-full gap-2" onClick={handleManage} disabled={loading === "manage"}>
                      {loading === "manage" && <Loader2 className="h-4 w-4 animate-spin" />}
                      {lang === "ar" ? "إدارة الاشتراك" : "Manage"}
                    </Button>
                  ) : (
                    <Button
                      className={`w-full gap-2 ${isFeatured ? "bg-gradient-to-r from-primary to-purple-500 hover:opacity-90" : ""}`}
                      onClick={() => handleSubscribe(plan.id)}
                      disabled={loading === plan.id}
                    >
                      {loading === plan.id ? <Loader2 className="h-4 w-4 animate-spin" /> : <Crown className="h-4 w-4" />}
                      {lang === "ar" ? "اشترك الآن" : "Subscribe"}
                    </Button>
                  )}
                </CardContent>
              </Card>
            );
          })}
        </div>

        <div className="mt-8 flex flex-col items-center gap-3">
          <Button variant="ghost" size="sm" className="gap-2" onClick={handleRestore} disabled={loading === "restore"}>
            {loading === "restore" && <Loader2 className="h-4 w-4 animate-spin" />}
            {msg("استعادة الاشتراك", "Restaurer l'achat", "Restore purchase")}
          </Button>
          <p className="text-center text-xs text-muted-foreground">
            {msg(
              "🔒 دفع آمن ومشفّر • إلغاء في أي وقت • يعمل على كل أجهزتك",
              "🔒 Paiement sécurisé • Annulation à tout moment • Sur tous vos appareils",
              "🔒 Secure encrypted payment • Cancel anytime • Works on all your devices"
            )}
          </p>
        </div>
      </main>
    </div>
  );
};

export default Pricing;
