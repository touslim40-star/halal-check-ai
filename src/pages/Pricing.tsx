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
  id: "free" | "monthly_199" | "premium_monthly_299" | "premium_annual_999" | "vip_annual_2999";
  tier: "free" | "premium" | "vip";
  icon: typeof Zap;
  iconColor: string;
  name: Localized;
  price: string;
  period: Localized;
  badge?: Localized;
  features: ReadonlyArray<Localized>;
};

const paidFeatures: ReadonlyArray<Localized> = [
  { ar: "فحوصات AI متقدمة بلا حد يومي", fr: "Analyses IA avancées sans quota quotidien", en: "Advanced AI scans without a daily cap" },
  { ar: "حتى 3 صور للمنتج في الفحص الواحد", fr: "Jusqu’à 3 photos par analyse", en: "Up to 3 product photos per scan" },
  { ar: "سجل الفحوصات والمفضلة", fr: "Historique et favoris", en: "Scan history and favorites" },
  { ar: "مساعد Mohammed AI والمحادثة الصوتية", fr: "Assistant Mohammed AI et conversation vocale", en: "Mohammed AI assistant and voice chat" },
  { ar: "وضع دون إنترنت بمرجع محلي محدود للمكونات", fr: "Mode hors ligne avec une référence locale limitée", en: "Offline mode with a limited local ingredient reference" },
  { ar: "سلة حلال Premium: حتى 5 قوائم و100 منتج في كل قائمة", fr: "Panier halal Premium : jusqu’à 5 listes et 100 produits par liste", en: "Premium Halal Basket: up to 5 lists and 100 items per list" },
  { ar: "تتبّع الكميات والأسعار والميزانية التقديرية لكل قائمة", fr: "Suivi des quantités, des prix et du budget estimé", en: "Track quantities, prices, and estimated budget for each list" },
  { ar: "وضع رحلة التسوق مع ترتيب المنتجات حسب أقسام المتجر وتتبع ما تم جمعه", fr: "Mode course : classement par rayon et suivi des articles récupérés", en: "Shopping trip mode: organize by aisle and track collected items" },
  { ar: "ملاحظات خاصة وتصدير CSV ومشاركة قائمة المشتريات", fr: "Notes privées, export CSV et partage des listes", en: "Private notes, CSV export, and shopping-list sharing" },
  { ar: "كل الميزات المدفوعة مفعّلة بعد تأكيد الدفع", fr: "Toutes les fonctions payantes après confirmation du paiement", en: "All paid features after payment confirmation" },
];

const plans: ReadonlyArray<Plan> = [
  {
    id: "free",
    tier: "free",
    icon: Zap,
    iconColor: "text-primary",
    name: { ar: "مجاني", fr: "Gratuit", en: "Free" },
    price: "$0",
    period: { ar: "للأبد", fr: "À vie", en: "Forever" },
    features: [
      { ar: "3 فحوصات فقط كل يوم", fr: "3 analyses par jour", en: "3 scans per day" },
      { ar: "نتائج أساسية مع توضيح درجة الثقة", fr: "Résultats essentiels avec niveau de confiance", en: "Essential results with confidence level" },
      { ar: "قاعدة بيانات المنتجات ومكتبة المكونات", fr: "Base produits et bibliothèque d’ingrédients", en: "Product database and ingredient library" },
    ],
  },
  {
    id: "monthly_199",
    tier: "premium",
    icon: Zap,
    iconColor: "text-emerald-500",
    name: { ar: "اشتراك شهري", fr: "Mensuel", en: "Monthly" },
    price: "$1.99",
    period: { ar: "/شهر", fr: "/mois", en: "/month" },
    features: paidFeatures,
  },
  {
    id: "premium_monthly_299",
    tier: "premium",
    icon: Crown,
    iconColor: "text-yellow-500",
    name: { ar: "Premium شهري", fr: "Premium mensuel", en: "Premium Monthly" },
    price: "$2.99",
    period: { ar: "/شهر", fr: "/mois", en: "/month" },
    badge: { ar: "الأكثر شعبية", fr: "Le plus populaire", en: "Most popular" },
    features: paidFeatures,
  },
  {
    id: "premium_annual_999",
    tier: "premium",
    icon: Crown,
    iconColor: "text-yellow-500",
    name: { ar: "Premium سنوي", fr: "Premium annuel", en: "Premium Annual" },
    price: "$9.99",
    period: { ar: "/سنة", fr: "/an", en: "/year" },
    features: [
      ...paidFeatures,
      { ar: "قيمة سنوية أوفر مقارنة بالدفع الشهري", fr: "Tarif annuel plus avantageux", en: "Lower annual cost than monthly billing" },
    ],
  },
  {
    id: "vip_annual_2999",
    tier: "vip",
    icon: Sparkles,
    iconColor: "text-purple-500",
    name: { ar: "VIP سنوي", fr: "VIP annuel", en: "VIP Annual" },
    price: "$29.99",
    period: { ar: "/سنة", fr: "/an", en: "/year" },
    badge: { ar: "الخطة الأعلى", fr: "Offre supérieure", en: "Top tier" },
    features: [
      ...paidFeatures,
      { ar: "سلة VIP: حتى 20 قائمة مشتريات مستقلة", fr: "Panier VIP : jusqu’à 20 listes d’achats", en: "VIP Basket: up to 20 separate shopping lists" },
      { ar: "مختبر مقارنة الأسعار بين المتاجر وتحديد أقل سعر مسجّل لكل منتج", fr: "Laboratoire de comparaison des prix entre magasins et repérage du prix saisi le plus bas", en: "Store price comparison lab that highlights the lowest manually recorded price per item" },
      { ar: "مقارنة أسعار نفس المنتج بين متاجر تسجل أسعارها يدوياً، مع إبراز الأرخص", fr: "Comparaison des prix saisis manuellement entre magasins, avec le moins cher mis en évidence", en: "Compare manually entered store prices for each product and highlight the lowest" },
      { ar: "عدسة الطبق VIP: تعرّف بصري على الأطعمة الظاهرة مع تنبيه بالمكونات التي لا يمكن للصورة كشفها", fr: "Lentille du plat VIP : reconnaissance des aliments visibles avec avertissement sur les ingrédients invisibles", en: "VIP Meal Lens: visual recognition of visible foods with clear warnings about ingredients a photo cannot reveal" },
      { ar: "شارة VIP وتقارير متقدمة", fr: "Badge VIP et rapports avancés", en: "VIP badge and advanced reports" },
      { ar: "أولوية الدعم والميزات التجريبية", fr: "Assistance prioritaire et nouveautés en avant-première", en: "Priority support and early features" },
    ],
  },
];

const Pricing = () => {
  const { lang } = useLanguage();
  const displayLang = lang === "ar" || lang === "fr" ? lang : "en";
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
      if (error || !data) {
        setSubscriptionState("error");
        return null;
      }
      setCurrentTier(data.tier || "free");
      setSubscriptionEnd(data.subscription_end ?? null);
      setSubscriptionState("ready");
      return data.tier || "free";
    } catch {
      setSubscriptionState("error");
      return null;
    }
  };

  const handleSubscribe = async (planCode: string) => {
    if (!user) {
      toast.info(msg("سجّل الدخول أولاً لإتمام الاشتراك", "Connectez-vous d'abord", "Please sign in first"));
      navigate("/تسجيل-الدخول?redirect=%2Fالاشتراك");
      return;
    }
    if (subscriptionState !== "ready") {
      toast.info(msg("تحقق من حالة اشتراكك أولاً", "Vérifiez d’abord votre abonnement", "Check your subscription status first"));
      return;
    }
    if (currentTier !== "free") {
      await handleManage();
      return;
    }
    setLoading(planCode);
    try {
      const { data, error } = await supabase.functions.invoke("create-checkout", { body: { planCode } });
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
        const message = reason === "price_not_configured"
          ? msg("هذا السعر لم يُربط بعد ببوابة الدفع. لن يتم خصم أي مبلغ قبل إعداده.", "Ce tarif n’est pas encore relié au prestataire de paiement. Aucun débit ne sera effectué avant sa configuration.", "This price is not connected to checkout yet. No payment will be taken until it is configured.")
          : reason === "price_configuration_mismatch"
          ? msg("إعداد سعر الدفع لا يطابق السعر أو المدة الظاهرة. أوقفنا العملية لحمايتك ولم يتم إنشاء الدفع.", "Le tarif configuré ne correspond pas au prix ou à la durée affichés. Le paiement a été bloqué.", "The configured Stripe Price does not match the displayed amount or billing period. Checkout was blocked.")
          : reason === "checkout_not_configured"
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
    <div className="pricing-page relative isolate min-h-screen overflow-hidden bg-background">
      <div aria-hidden="true" className="pricing-3d-scene pointer-events-none absolute inset-0 z-0 overflow-hidden">
        <div className="pricing-3d-grid" />
        <div className="pricing-3d-orb pricing-3d-orb-a" />
        <div className="pricing-3d-orb pricing-3d-orb-b" />
        <div className="pricing-3d-ring pricing-3d-ring-a" />
        <div className="pricing-3d-ring pricing-3d-ring-b" />
        <div className="pricing-3d-particles" />
      </div>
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
      <main className="container relative z-10 max-w-7xl py-8 px-4 pb-24">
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
        <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-5">
          {plans.map((plan, idx) => {
            const Icon = plan.icon;
            const isCurrent = plan.tier === "vip" && currentTier === "vip";
            const isFeatured = plan.id === "premium_monthly_299";
            const isVip = plan.tier === "vip";
            return (
              <Card
                key={plan.id}
                className={`relative overflow-hidden backdrop-blur-xl border-2 transition-all duration-500 hover:-translate-y-2 hover:shadow-2xl animate-fade-in ${
                  isVip ? "pricing-vip-card border-amber-400/70 shadow-amber-500/20 shadow-2xl" :
                  isCurrent ? "border-green-500 shadow-green-500/20 shadow-xl" :
                  isFeatured ? "border-primary shadow-primary/20 shadow-xl md:scale-105" :
                  "border-border"
                }`}
                style={{ animationDelay: `${idx * 100}ms` }}
              >
                {isVip && <div className="pricing-vip-sheen" aria-hidden="true" />}
                {plan.badge && !isCurrent && (
                  <div className="absolute top-0 end-0">
                    <Badge className="rounded-none rounded-es-lg px-3 py-1 bg-gradient-to-r from-primary to-purple-500">
                      {plan.badge[displayLang]}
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
                  <ul className="space-y-2 mb-6 min-h-[360px]">
                    {plan.features.map((f, i) => (
                      <li key={i} className="flex items-start gap-2 text-sm">
                        <Check className="h-4 w-4 text-primary flex-shrink-0 mt-0.5" />
                        <span>{f[lang]}</span>
                      </li>
                    ))}
                  </ul>
                  {plan.tier === "free" ? (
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


        <div className="mt-6 rounded-2xl border border-primary/20 bg-primary/5 p-4 text-center">
          <p className="text-sm font-bold text-foreground">{msg("كل الاشتراكات المدفوعة تفتح الميزات المدفوعة فور تأكيد مزوّد الدفع للاشتراك.", "Tous les abonnements payants activent les fonctions après confirmation du prestataire.", "Every paid plan unlocks paid features as soon as the payment provider confirms the subscription.")}</p>
          <p className="mt-2 text-xs leading-6 text-muted-foreground">{msg("تنبيه دقة: وضع عدم الاتصال يوفّر مرجعاً محلياً محدوداً للمكونات فقط؛ الفحص الكامل بالذكاء الاصطناعي والصور يحتاج إلى الإنترنت.", "Précision : le mode hors ligne fournit uniquement une petite référence locale ; l’analyse IA complète et les images nécessitent Internet.", "Accuracy note: offline mode provides a limited local ingredient reference only; full AI and image scans require an internet connection.")}</p>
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

        <section className="mt-10 rounded-3xl border border-emerald-500/20 bg-gradient-to-br from-emerald-500/10 via-card to-primary/5 p-5 sm:p-7">
          <div className="flex items-start gap-3">
            <ShieldCheck className="mt-1 h-7 w-7 shrink-0 text-emerald-600" />
            <div>
              <h2 className="text-xl font-black">{msg("حماية الحساب والبطاقة البنكية", "Protection du compte et de la carte", "Account and bank-card protection")}</h2>
              <p className="mt-2 text-sm leading-7 text-muted-foreground">{msg("لا تكتب رقم البطاقة أو تاريخ انتهائها أو CVV داخل التطبيق أو في المحادثة. عند توفر الاشتراك ينتقل الدفع إلى صفحة مستضافة لدى مزوّد الدفع. يحتفظ HalalCheck AI بحالة الاشتراك ومعرّفاته للتحقق من المزايا، وليس برقم البطاقة الكامل أو CVV.", "Ne saisissez pas le numéro de carte, sa date d’expiration ou le CVV dans l’application ou le chat. Le paiement s’effectue sur une page hébergée par le prestataire. HalalCheck AI conserve les identifiants et l’état de l’abonnement, pas le numéro complet ni le CVV.", "Never enter your card number, expiry date, or CVV inside the app or chat. Checkout is handled on a provider-hosted page. HalalCheck AI keeps subscription identifiers and status—not the full card number or CVV.")}</p>
              <p className="mt-2 text-xs leading-6 text-muted-foreground">{msg("تحقق من عنوان صفحة الدفع قبل إدخال معلوماتك، ولا تشارك كلمة المرور أو رمز التحقق مع أي شخص.", "Vérifiez l’adresse de paiement et ne partagez jamais votre mot de passe ou code de vérification.", "Verify the checkout address and never share your password or verification code.")}</p>
            </div>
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
              "🔒 صفحة دفع لدى مزوّد خارجي • لا نطلب CVV داخل التطبيق • تحقق من الاشتراك عبر الخادم",
              "🔒 Paiement chez un prestataire externe • Aucun CVV dans l’application • Vérification côté serveur",
              "🔒 Provider-hosted checkout • No in-app CVV collection • Server-side entitlement verification"
            )}
          </p>
        </div>
      </main>
    </div>
  );
};

export default Pricing;
