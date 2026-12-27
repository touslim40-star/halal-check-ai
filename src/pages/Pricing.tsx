import { useLanguage } from "@/contexts/LanguageContext";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Check, Crown, Zap, Loader2, Sparkles, CreditCard, Camera, MessageCircle, Mic, Languages, ShieldCheck } from "lucide-react";
import AppHeader from "@/components/AppHeader";
import { Helmet } from "react-helmet-async";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";

type Localized = { ar: string; fr: string; en: string };
type Plan = {
  id: "free" | "premium" | "vip";
  icon: typeof Zap;
  iconColor: string;
  name: Localized;
  price: string;
  period: Localized;
  badge?: Localized;
  features: ReadonlyArray<Localized>;
};

const plans: ReadonlyArray<Plan> = [
  {
    id: "free",
    icon: Zap,
    iconColor: "text-primary",
    name: { ar: "مجاني", fr: "Gratuit", en: "Free" },
    price: "$0",
    period: { ar: "للأبد", fr: "À vie", en: "Forever" },
    features: [
      { ar: "5 فحوصات يومياً", fr: "5 analyses par jour", en: "5 scans per day" },
      { ar: "نتائج أساسية", fr: "Résultats essentiels", en: "Essential results" },
      { ar: "قاعدة بيانات عالمية", fr: "Base de données mondiale", en: "Global product database" },
      { ar: "مكتبة المكونات", fr: "Bibliothèque des ingrédients", en: "Ingredient reference library" },
    ],
  },
  {
    id: "premium",
    icon: Crown,
    iconColor: "text-yellow-500",
    name: { ar: "بريميوم", fr: "Premium", en: "Premium" },
    price: "$9.99",
    period: { ar: "/سنة", fr: "/an", en: "/year" },
    badge: { ar: "الأكثر شعبية", fr: "Le plus populaire", en: "Most popular" },
    features: [
      { ar: "🚀 فحوصات غير محدودة", fr: "🚀 Analyses illimitées", en: "🚀 Unlimited scans" },
      { ar: "🧠 تحليل AI متطور", fr: "🧠 Analyse IA avancée", en: "🧠 Advanced AI analysis" },
      { ar: "📊 نتائج مفصلة", fr: "📊 Résultats détaillés", en: "📊 Detailed results" },
      { ar: "📜 سجل كامل", fr: "📜 Historique complet", en: "📜 Full scan history" },
      { ar: "❤️ حفظ غير محدود", fr: "❤️ Favoris illimités", en: "❤️ Unlimited favorites" },
      { ar: "🎨 ثيمات مميزة", fr: "🎨 Thèmes exclusifs", en: "🎨 Premium themes" },
      { ar: "🔥 الوصول المبكر", fr: "🔥 Accès anticipé", en: "🔥 Early access" },
    ],
  },
  {
    id: "vip",
    icon: Sparkles,
    iconColor: "text-purple-500",
    name: { ar: "VIP", fr: "VIP", en: "VIP" },
    price: "$29.99",
    period: { ar: "/سنة", fr: "/an", en: "/year" },
    badge: { ar: "الخطة الأعلى", fr: "Offre supérieure", en: "Top tier" },
    features: [
      { ar: "✨ كل مميزات Premium", fr: "✨ Tous les avantages Premium", en: "✨ All Premium benefits" },
      { ar: "🤖 مساعد AI متقدم", fr: "🤖 Assistant IA avancé", en: "🤖 Advanced AI assistant" },
      { ar: "📈 تقارير متقدمة", fr: "📈 Rapports avancés", en: "📈 Advanced reports" },
      { ar: "🏆 شارة VIP", fr: "🏆 Badge VIP", en: "🏆 VIP badge" },
      { ar: "⚡ أولوية الدعم", fr: "⚡ Assistance prioritaire", en: "⚡ Priority support" },
      { ar: "🎁 محتوى حصري", fr: "🎁 Contenu exclusif", en: "🎁 Exclusive content" },
      { ar: "📦 تنزيل تقارير PDF", fr: "📦 Export PDF", en: "📦 PDF report export" },
      { ar: "🌟 ميزات تجريبية مبكرة", fr: "🌟 Accès anticipé aux nouveautés", en: "🌟 Early beta features" },
    ],
  },
];

const Pricing = () => {
  const { lang } = useLanguage();
  const navigate = useNavigate();
  const [loading, setLoading] = useState<string | null>(null);
  const [currentTier, setCurrentTier] = useState<string>("free");
  const [subscriptionState, setSubscriptionState] = useState<"loading" | "ready" | "error">("loading");
  const [subscriptionEnd, setSubscriptionEnd] = useState<string | null>(null);
  const [user, setUser] = useState<any>(null);

  const msg = (ar: string, fr: string, en: string) => (lang === "ar" ? ar : lang === "fr" ? fr : en);

  useEffect(() => {
    (async () => {
      const { data: { user } } = await supabase.auth.getUser();
      setUser(user);
      if (user) void checkSubscription();
      else { setCurrentTier("free"); setSubscriptionState("ready"); }
    })();
    const params = new URLSearchParams(window.location.search);
    if (params.get("success") === "true") {
      toast.success(msg("تم الاشتراك بنجاح! 🎉", "Abonnement activé ! 🎉", "Subscription activated! 🎉"));
      // Poll until the provider confirms activation, so the tier is never shown stale.
      let tries = 0;
      const poll = window.setInterval(async () => {
        tries++;
        const tier = await checkSubscription();
        if ((tier && tier !== "free") || tries >= 12) window.clearInterval(poll);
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
      setSubscriptionState("ready");
      return data.tier || "free";
    } catch {
      setSubscriptionState("error");
      return null;
    }
  };

  const handleSubscribe = async (tier: string) => {
    if (!user) {
      toast.info(msg("سجّل الدخول أولاً لإتمام الاشتراك", "Connectez-vous d'abord", "Please sign in first"));
      navigate("/تسجيل-الدخول?redirect=%2Fالاشتراك");
      return;
    }
    if (subscriptionState !== "ready") {
      toast.info(msg("تحقق من حالة اشتراكك أولاً", "Vérifiez d’abord votre abonnement", "Check your subscription status first"));
      return;
    }
    if (tier === currentTier) {
      toast.info(msg("أنت مشترك بالفعل في هذه الخطة", "Vous avez déjà cette formule", "You're already on this plan"));
      return;
    }
    if (currentTier !== "free") {
      await handleManage();
      return;
    }
    setLoading(tier);
    try {
      const { data, error } = await supabase.functions.invoke("create-checkout", { body: { tier } });
      if (error) {
        const response = (error as any)?.context;
        const details = response && typeof response.clone === "function"
          ? await response.clone().json().catch(() => null)
          : null;
        if (details?.error === "active_subscription_use_portal") {
          await handleManage();
          return;
        }
        const reason = details?.error;
        const message = reason === "checkout_not_configured"
          ? msg("الدفع غير مهيأ على الخادم بعد. راجع إعدادات Stripe في Supabase.", "Le paiement n’est pas encore configuré sur le serveur.", "Stripe checkout is not configured on the server yet.")
          : reason === "verified_account_required"
          ? msg("أكد بريدك الإلكتروني أولاً ثم أعد المحاولة.", "Confirmez d’abord votre e-mail.", "Verify your email before continuing.")
          : msg("تعذّر فتح الدفع. تحقق من الاتصال وإعدادات الدفع ثم أعد المحاولة.", "Impossible d’ouvrir le paiement. Vérifiez la configuration puis réessayez.", "Checkout could not start. Check the payment setup and try again.");
        toast.error(message);
        return;
      }
      if (!data?.url) throw new Error("checkout_url_missing");
      window.location.assign(data.url);
    } catch {
      toast.error(msg("تعذّر إنشاء جلسة الدفع. حاول مجدداً.", "Impossible de créer la session de paiement.", "Could not create the checkout session. Please try again."));
    } finally {
      setLoading(null);
    }
  };

  const handleRestore = async () => {
    setLoading("restore");
    const tier = await checkSubscription();
    setLoading(null);
    if (!tier) toast.error(msg("تعذّر الاتصال بخدمة الاشتراكات. أعد المحاولة.", "Impossible de vérifier l’abonnement.", "Could not verify the subscription. Try again."));
    else if (tier !== "free") toast.success(msg("تم استعادة اشتراكك ✅", "Abonnement restauré ✅", "Subscription restored ✅"));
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
              {msg(`✅ أنت ${currentTier === "vip" ? "VIP" : "Premium"} حالياً`, `✅ Votre formule : ${currentTier.toUpperCase()}`, `✅ Your plan: ${currentTier.toUpperCase()}`)}
            </Badge>
          )}
        </div>

        {subscriptionState === "error" && (
          <div role="alert" className="mb-6 flex flex-col items-center gap-3 rounded-2xl border border-amber-500/30 bg-amber-500/10 p-4 text-center">
            <p className="text-sm font-semibold text-foreground">{msg("تعذّر التحقق من اشتراكك. أعد المحاولة قبل بدء دفع جديد.", "Impossible de vérifier votre abonnement. Réessayez avant tout paiement.", "We could not verify your subscription. Retry before starting another payment.")}</p>
            <Button variant="outline" size="sm" onClick={() => void checkSubscription()}>{msg("إعادة التحقق", "Réessayer", "Retry verification")}</Button>
          </div>
        )}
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
                      {plan.badge[lang]}
                    </Badge>
                  </div>
                )}
                {isCurrent && (
                  <div className="absolute top-0 end-0">
                    <Badge className="rounded-none rounded-es-lg px-3 py-1 bg-green-500">
                      {msg("خطتك", "Votre formule", "Your plan")}
                    </Badge>
                  </div>
                )}
                <CardHeader className="text-center">
                  <Icon className={`h-12 w-12 mx-auto mb-2 ${plan.iconColor}`} />
                  <CardTitle className="text-2xl">{plan.name[lang]}</CardTitle>
                  <div className="mt-2">
                    <span className="text-4xl font-bold">{plan.price}</span>
                    <span className="text-sm text-muted-foreground">{plan.period[lang]}</span>
                  </div>
                  {subscriptionEnd && isCurrent && (
                    <p className="text-xs text-green-600 mt-1">
                      {msg("ينتهي: ", "Se termine le : ", "Ends: ")}{new Date(subscriptionEnd).toLocaleDateString(lang === "ar" ? "ar-DZ" : lang === "fr" ? "fr-FR" : "en-US")}
                    </p>
                  )}
                </CardHeader>
                <CardContent>
                  <ul className="space-y-2 mb-6 min-h-[280px]">
                    {plan.features.map((f, i) => (
                      <li key={i} className="flex items-start gap-2 text-sm">
                        <Check className="h-4 w-4 text-primary flex-shrink-0 mt-0.5" />
                        <span>{f[lang]}</span>
                      </li>
                    ))}
                  </ul>
                  {plan.id === "free" ? (
                    <Button variant="outline" className="w-full" onClick={() => navigate("/")}>
                      {msg("ابدأ مجاناً", "Commencer gratuitement", "Start free")}
                    </Button>
                  ) : isCurrent ? (
                    <Button variant="outline" className="w-full gap-2" onClick={handleManage} disabled={loading === "manage"}>
                      {loading === "manage" && <Loader2 className="h-4 w-4 animate-spin" />}
                      {msg("إدارة الاشتراك", "Gérer l’abonnement", "Manage subscription")}
                    </Button>
                  ) : (
                    <Button
                      className={`w-full gap-2 ${isFeatured ? "bg-gradient-to-r from-primary to-purple-500 hover:opacity-90" : ""}`}
                      onClick={() => handleSubscribe(plan.id)}
                      disabled={loading === plan.id || subscriptionState !== "ready"}
                    >
                      {loading === plan.id ? <Loader2 className="h-4 w-4 animate-spin" /> : <Crown className="h-4 w-4" />}
                      {currentTier !== "free" ? msg("تغيير الخطة", "Changer de formule", "Change plan") : msg("اشترك الآن", "S’abonner", "Subscribe")}
                    </Button>
                  )}
                </CardContent>
              </Card>
            );
          })}
        </div>


        <section className="mt-12 space-y-5">
          <div className="text-center">
            <Badge variant="outline" className="mb-2">{msg("ما وراء الفحص العادي", "Au-delà du scan classique", "Beyond a basic scan")}</Badge>
            <h2 className="text-2xl font-black">{msg("مختبر الذكاء الغذائي", "Laboratoire d’intelligence produit", "Product intelligence lab")}</h2>
            <p className="mx-auto mt-2 max-w-2xl text-sm leading-7 text-muted-foreground">{msg("أدوات لفهم الملصقات والأدلة، لا مجرد لون أخضر أو أحمر.", "Des outils pour comprendre les étiquettes et les preuves.", "Tools to understand labels and evidence—not just a green or red label.")}</p>
          </div>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {[
              { icon: Camera, title: msg("فحص متعدد الصور", "Analyse multi-photos", "Multi-photo analysis"), desc: msg("حتى 3 صور للواجهة وقائمة المكونات.", "Jusqu’à 3 photos de l’emballage et des ingrédients.", "Up to 3 package and ingredient photos.") },
              { icon: MessageCircle, title: msg("اسأل محمد AI", "Demandez à Mohammed AI", "Ask Mohammed AI"), desc: msg("ناقش النتيجة وأرفق صورة في المحادثة.", "Discutez du résultat et joignez une photo.", "Discuss results and attach a product photo.") },
              { icon: Mic, title: msg("محادثة صوتية", "Conversation vocale", "Voice conversation"), desc: msg("إدخال صوتي والاستماع للردود حيثما يتوفر.", "Saisie vocale et écoute des réponses.", "Voice input and spoken replies where supported.") },
              { icon: Languages, title: msg("ثلاث لغات", "Trois langues", "Three languages"), desc: msg("العربية والفرنسية والإنجليزية.", "Arabe, français et anglais.", "Arabic, French and English.") },
            ].map((item, i) => {
              const Icon = item.icon;
              return <Card key={i} className="border-primary/15 bg-card/70 transition hover:-translate-y-1 hover:border-primary/40">
                <CardContent className="p-5">
                  <span className="mb-3 flex h-11 w-11 items-center justify-center rounded-xl bg-primary/10 text-primary"><Icon className="h-5 w-5" /></span>
                  <h3 className="font-bold">{item.title}</h3>
                  <p className="mt-2 text-xs leading-6 text-muted-foreground">{item.desc}</p>
                </CardContent>
              </Card>;
            })}
          </div>
        </section>

        <section className="mt-10 rounded-3xl border border-primary/20 bg-gradient-to-br from-primary/10 via-card to-emerald-500/5 p-5 sm:p-7">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <div className="mb-2 flex items-center gap-2 text-primary"><CreditCard className="h-5 w-5" /><span className="text-xs font-bold uppercase tracking-wide">Algeria payment options</span></div>
              <h2 className="text-xl font-black">{msg("طرق دفع محلية قيد التحضير", "Moyens de paiement locaux en préparation", "Local payment methods in preparation")}</h2>
              <p className="mt-1 max-w-2xl text-sm leading-6 text-muted-foreground">{msg("معاينة لخيارات CIB وChargily. الأزرار تجريبية فقط ولا تفتح بوابة دفع ولا تخصم أي مبلغ.", "Aperçu des options CIB et Chargily. Aucun paiement ni débit n’est effectué.", "A preview of CIB and Chargily. These placeholders do not open checkout or charge money.")}</p>
            </div>
            <Badge variant="secondary" className="w-fit shrink-0">{msg("تجريبي — غير مفعّل", "Démo — non activé", "Demo — not active")}</Badge>
          </div>
          <div className="mt-5 grid gap-3 sm:grid-cols-2">
            <div className="flex items-center justify-between gap-3 rounded-2xl border border-border bg-background/70 p-4">
              <div className="flex items-center gap-3"><span className="flex h-10 w-14 items-center justify-center rounded-lg bg-blue-600 text-sm font-black text-white">CIB</span><div><p className="font-bold">CIB</p><p className="text-xs text-muted-foreground">{msg("بطاقة بنكية جزائرية", "Carte bancaire algérienne", "Algerian bank card")}</p></div></div>
              <Button type="button" variant="outline" disabled>{msg("قريباً", "Bientôt", "Coming soon")}</Button>
            </div>
            <div className="flex items-center justify-between gap-3 rounded-2xl border border-border bg-background/70 p-4">
              <div className="flex items-center gap-3"><span className="flex h-10 w-14 items-center justify-center rounded-lg bg-emerald-600 text-xs font-black text-white">CH</span><div><p className="font-bold">Chargily Pay</p><p className="text-xs text-muted-foreground">{msg("حل دفع محلي", "Solution de paiement locale", "Local payment solution")}</p></div></div>
              <Button type="button" variant="outline" disabled>{msg("قريباً", "Bientôt", "Coming soon")}</Button>
            </div>
          </div>
          <p className="mt-4 flex items-start gap-2 text-[11px] leading-5 text-muted-foreground"><ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-primary" />{msg("لن يُفعّل الدفع الحقيقي إلا بعد الإعداد الرسمي والتحقق من حساب التاجر واختبار المعاملات بأمان.", "Le paiement réel nécessitera la configuration officielle, la vérification du compte marchand et des tests sécurisés.", "Live payments require official merchant setup, account verification and secure transaction testing.")}</p>
        </section>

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
