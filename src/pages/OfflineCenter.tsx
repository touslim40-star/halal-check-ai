import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Helmet } from "react-helmet-async";
import {
  Camera, Database, Smartphone, Layers3, ScanBarcode, Sparkles, Bot, Apple,
  Search, MapPin, Users, Cloud, CreditCard, Trophy, Bell, BookOpen,
  ShoppingBasket, Wifi, WifiOff, CheckCircle2, AlertCircle, ArrowLeft,
  type LucideIcon,
} from "lucide-react";
import AppHeader from "@/components/AppHeader";
import { Card } from "@/components/ui/card";
import { useLanguage } from "@/contexts/LanguageContext";

type Feature = { icon: LucideIcon; title: string; description: string; label?: string };

const COPY = {
  ar: {
    title: "مركز العمل دون إنترنت",
    subtitle: "كل أقسام HalalCheck AI تبقى ظاهرة. هنا تعرف ما يعمل على الجهاز وما يحتاج اتصالاً بالخوادم.",
    connected: "الجهاز متصل بالشبكة",
    offline: "أنت الآن دون اتصال",
    readyTitle: "مميزات تعمل محلياً",
    readySub: "لا تحتاج إلى الاتصال بعد تجهيز ملفات التطبيق.",
    limitedTitle: "مميزات تعمل جزئياً",
    limitedSub: "تقدر تستعمل الجزء المحلي، لكن جلب المعلومات والتحليل يحتاج الإنترنت.",
    onlineTitle: "مميزات تتطلب الإنترنت",
    onlineSub: "تبقى ظاهرة في التطبيق، لكن بياناتها أو خدماتها لن تتحدث حتى يعود الاتصال.",
    local: [
      { icon: Camera, title: "التصوير وحفظ الصور", description: "التقط صور المنتجات واحفظها داخل هذا الجهاز، ثم اعرضها أو احذفها لاحقاً. الصور لا تُرفع تلقائياً." },
      { icon: Database, title: "مرجع المكونات المحلي", description: "ابحث يدوياً في الرموز والمكونات الموجودة في القاعدة المحلية المحدودة، مثل E471 والجيلاتين." },
      { icon: Apple, title: "موسوعة المشتريات الحلال", description: "دليل محلي قابل للبحث للفواكه والخضر والمشروبات والحبوب والألبان واللحوم والأسماك والحلويات." },
      { icon: Smartphone, title: "فتح التطبيق المثبّت", description: "افتح واجهة التطبيق والتنقل بين الشاشات والملفات البرمجية التي تم تنزيلها مسبقاً." },
      { icon: Layers3, title: "واجهة أقسام التطبيق", description: "تبقى الأقسام ظاهرة ويمكن فتح واجهاتها بعد تنزيل حزمة التطبيق. المحتوى الذي يأتي من الخادم قد لا يظهر دون اتصال." },
    ] as Feature[],
    partial: [
      { icon: ScanBarcode, title: "قراءة الباركود بالكاميرا", description: "يمكن قراءة الرمز محلياً إذا كانت الكاميرا والصلاحيات متاحة؛ البحث عن بيانات المنتج والتحقق من مكوناته يتطلب الإنترنت." },
      { icon: BookOpen, title: "الأدلة والمقالات", description: "الصفحات التي تم تخزين ملفاتها تفتح؛ أما المعلومات الجديدة أو المحتوى الذي يُجلب من الخادم فيحتاج اتصالاً." },
      { icon: ShoppingBasket, title: "سلة المنتجات والمقارنة", description: "قد تبقى الواجهة متاحة، لكن جلب المنتجات والأسعار أو مزامنة البيانات يحتاج الإنترنت." },
    ] as Feature[],
    online: [
      { icon: Sparkles, title: "تحليل الصور بالذكاء الاصطناعي", description: "إرسال الصورة وتحليل المكونات ومصادرها وإعادة التحقق يتطلب اتصالاً بالخدمة." },
      { icon: Bot, title: "المرافق الذكي", description: "المحادثة والإجابات المبنية على الذكاء الاصطناعي تتطلب الإنترنت." },
      { icon: Search, title: "البحث العالمي عن المنتجات", description: "البحث عن المنتجات والعلامات التجارية وقواعد بيانات الباركود يتطلب الاتصال." },
      { icon: MapPin, title: "دليل المتاجر والمنتجات", description: "النتائج والمواقع والتحديثات الحالية تحتاج الإنترنت." },
      { icon: Cloud, title: "الحساب والسجل والمزامنة", description: "تسجيل الدخول، استرجاع السجل السحابي، النسخ الاحتياطي ومزامنة الأجهزة تتطلب الإنترنت." },
      { icon: Trophy, title: "النقاط والمكافآت والتحديات", description: "التحقق من النقاط والإنجازات ومزامنتها مع الحساب يحتاج الاتصال." },
      { icon: Users, title: "المجتمع والتنبيهات", description: "المشاركات والتنبيهات والتحديثات المباشرة تتطلب الإنترنت." },
      { icon: CreditCard, title: "الاشتراكات والدفع", description: "التحقق من حالة الاشتراك وعمليات الدفع يتطلب اتصالاً آمناً بالخدمة." },
      { icon: Bell, title: "الخدمات والبيانات الحية", description: "أي ميزة تعتمد على تحديثات مباشرة أو بيانات خارجية تحتاج الإنترنت." },
    ] as Feature[],
    importantTitle: "مهم حتى لا تختلط عليك النتائج",
    important: "مرجع المكونات المحلي محدود، وليس فحصاً بالذكاء الاصطناعي ولا شهادة حلال ولا فتوى. عدم ظهور مكوّن في المرجع لا يعني أنه حلال. لا نخزن كلمات المرور أو بيانات الدفع في ذاكرة العمل دون اتصال.",
    goCamera: "افتح الكاميرا والصور المحفوظة",
    goReference: "افتح مرجع المكونات",
    allFeatures: "العودة إلى جميع المميزات",
    install: "ثبّت التطبيق أولاً، ثم افتحه مرة واحدة مع الإنترنت حتى ينتهي تنزيل ملفات الشاشات. بعدها تستطيع فتح الواجهة والخصائص المحلية دون اتصال.",
    statusLocal: "يعمل محلياً",
    statusPartial: "يعمل جزئياً",
    statusOnline: "يتطلب الإنترنت",
  },
  fr: {
    title: "Centre hors ligne",
    subtitle: "Toutes les sections restent visibles. Consultez ce qui fonctionne sur l’appareil et ce qui nécessite les serveurs.",
    connected: "Appareil connecté",
    offline: "Vous êtes hors ligne",
    readyTitle: "Fonctions locales",
    readySub: "Disponibles après le téléchargement des fichiers de l’application.",
    limitedTitle: "Fonctions partielles",
    limitedSub: "La partie locale peut fonctionner, mais les données et analyses nécessitent Internet.",
    onlineTitle: "Fonctions nécessitant Internet",
    onlineSub: "Elles restent visibles, mais leurs données ne seront pas actualisées avant le retour du réseau.",
    local: [
      { icon: Camera, title: "Prendre et enregistrer des photos", description: "Prenez des photos de produits et enregistrez-les sur cet appareil. Elles ne sont pas envoyées automatiquement." },
      { icon: Database, title: "Référence locale des ingrédients", description: "Recherchez manuellement dans la base locale limitée, notamment E471 et la gélatine." },
      { icon: Apple, title: "Guide des courses halal", description: "Guide local consultable des fruits, légumes, boissons, céréales, produits laitiers, viandes, poissons et confiseries." },
      { icon: Smartphone, title: "Ouvrir l’application installée", description: "Accédez à l’interface et aux fichiers déjà téléchargés." },
      { icon: Layers3, title: "Interface des sections", description: "Les interfaces préchargées restent accessibles ; les données fournies par un serveur peuvent manquer hors ligne." },
    ] as Feature[],
    partial: [
      { icon: ScanBarcode, title: "Lecture du code-barres", description: "La lecture locale peut fonctionner si la caméra est autorisée ; la recherche des données produit nécessite Internet." },
      { icon: BookOpen, title: "Guides et articles", description: "Les pages mises en cache s’ouvrent ; les nouveaux contenus et mises à jour nécessitent Internet." },
      { icon: ShoppingBasket, title: "Panier et comparaison", description: "L’interface peut rester disponible, mais les produits, prix et synchronisations nécessitent Internet." },
    ] as Feature[],
    online: [
      { icon: Sparkles, title: "Analyse IA des photos", description: "L’envoi et l’analyse des ingrédients nécessitent la connexion au service." },
      { icon: Bot, title: "Assistant intelligent", description: "Les conversations et réponses IA nécessitent Internet." },
      { icon: Search, title: "Recherche mondiale", description: "La recherche des produits, marques et données de codes-barres nécessite Internet." },
      { icon: MapPin, title: "Annuaire des produits et magasins", description: "Les résultats et informations à jour nécessitent Internet." },
      { icon: Cloud, title: "Compte, historique et synchronisation", description: "La connexion, l’historique cloud et la synchronisation nécessitent Internet." },
      { icon: Trophy, title: "Points et récompenses", description: "La validation et la synchronisation des points nécessitent Internet." },
      { icon: Users, title: "Communauté et alertes", description: "Les publications et notifications en direct nécessitent Internet." },
      { icon: CreditCard, title: "Abonnements et paiement", description: "La vérification de l’abonnement et les paiements nécessitent un service connecté." },
      { icon: Bell, title: "Données en direct", description: "Les fonctions reposant sur des données externes actualisées nécessitent Internet." },
    ] as Feature[],
    importantTitle: "Important",
    important: "La référence locale est limitée : elle ne remplace ni l’analyse IA, ni une certification halal, ni un avis religieux. L’absence d’un ingrédient dans la base ne signifie pas qu’il est halal. Les mots de passe et paiements ne sont pas stockés dans le mode hors ligne.",
    goCamera: "Ouvrir la caméra et les photos",
    goReference: "Ouvrir la référence des ingrédients",
    allFeatures: "Retour aux fonctionnalités",
    install: "Installez d’abord l’application et ouvrez-la une fois en ligne pour télécharger les fichiers des écrans. Les interfaces et fonctions locales seront ensuite accessibles hors ligne.",
    statusLocal: "Local",
    statusPartial: "Partiel",
    statusOnline: "Internet requis",
  },
  en: {
    title: "Offline mode center",
    subtitle: "All sections remain visible. See what runs on this device and what depends on online services.",
    connected: "Device is connected",
    offline: "You are offline",
    readyTitle: "Works locally",
    readySub: "Available after the app files have been downloaded.",
    limitedTitle: "Partly available",
    limitedSub: "The local part may work, but fetching data and analysis requires internet.",
    onlineTitle: "Requires internet",
    onlineSub: "These features remain visible, but their data will not update until connectivity returns.",
    local: [
      { icon: Camera, title: "Capture and save photos", description: "Take product photos and save them on this device. They are not uploaded automatically." },
      { icon: Database, title: "Local ingredient reference", description: "Search the limited local reference, including entries such as E471 and gelatin." },
      { icon: Apple, title: "Halal grocery guide", description: "A searchable local guide to fruit, vegetables, drinks, grains, dairy, meat, fish, and sweets." },
      { icon: Smartphone, title: "Open the installed app", description: "Open the interface and files that have already been downloaded." },
      { icon: Layers3, title: "App section interfaces", description: "Preloaded interfaces remain available; data supplied by a server may not appear offline." },
    ] as Feature[],
    partial: [
      { icon: ScanBarcode, title: "Camera barcode reading", description: "Local decoding can work when camera permission is available; retrieving product information requires internet." },
      { icon: BookOpen, title: "Guides and articles", description: "Cached pages open; new content and updates require internet." },
      { icon: ShoppingBasket, title: "Basket and comparison", description: "The interface may remain available, but products, prices, and sync require internet." },
    ] as Feature[],
    online: [
      { icon: Sparkles, title: "AI photo analysis", description: "Uploading a photo and analyzing ingredients requires a connection to the service." },
      { icon: Bot, title: "Smart companion", description: "AI conversations and answers require internet." },
      { icon: Search, title: "Global product search", description: "Searching products, brands, and barcode databases requires internet." },
      { icon: MapPin, title: "Product and store directory", description: "Current search results and locations require internet." },
      { icon: Cloud, title: "Account, history, and sync", description: "Sign-in, cloud history, backup, and cross-device sync require internet." },
      { icon: Trophy, title: "Points and rewards", description: "Validating and syncing points and achievements requires internet." },
      { icon: Users, title: "Community and alerts", description: "Posts and live notifications require internet." },
      { icon: CreditCard, title: "Subscriptions and payments", description: "Checking subscription status and payments requires a secure online service." },
      { icon: Bell, title: "Live data", description: "Any feature relying on fresh external data requires internet." },
    ] as Feature[],
    importantTitle: "Important",
    important: "The local ingredient reference is limited. It is not an AI scan, halal certificate, or religious ruling. An ingredient missing from the reference is not necessarily halal. Passwords and payment details are not stored in offline mode.",
    goCamera: "Open camera and saved photos",
    goReference: "Open ingredient reference",
    allFeatures: "Back to all features",
    install: "Install the app first and open it once online so the app screens can be downloaded. The interface and local features can then open offline.",
    statusLocal: "Works locally",
    statusPartial: "Partly available",
    statusOnline: "Needs internet",
  },
};

export default function OfflineCenter() {
  const { lang } = useLanguage();
  const language = lang === "fr" || lang === "en" ? lang : "ar";
  const c = COPY[language];
  const [online, setOnline] = useState(() => typeof navigator === "undefined" || navigator.onLine);
  const dir = language === "ar" ? "rtl" : "ltr";

  useEffect(() => {
    const on = () => setOnline(true);
    const off = () => setOnline(false);
    window.addEventListener("online", on);
    window.addEventListener("offline", off);
    return () => {
      window.removeEventListener("online", on);
      window.removeEventListener("offline", off);
    };
  }, []);

  const groups = [
    { title: c.readyTitle, subtitle: c.readySub, items: c.local, style: "local" as const },
    { title: c.limitedTitle, subtitle: c.limitedSub, items: c.partial, style: "partial" as const },
    { title: c.onlineTitle, subtitle: c.onlineSub, items: c.online, style: "online" as const },
  ];

  const statusLabel = (style: "local" | "partial" | "online") =>
    style === "local" ? c.statusLocal : style === "partial" ? c.statusPartial : c.statusOnline;

  return (
    <div className="min-h-screen pb-24" dir={dir}>
      <Helmet><title>{c.title} | HalalCheck AI</title><meta name="description" content={c.subtitle} /></Helmet>
      <AppHeader />
      <main className="container max-w-3xl space-y-5 px-4 py-6">
        <section className="rounded-3xl border border-primary/20 bg-gradient-to-br from-primary/10 via-card to-cyan-500/[0.06] p-5 shadow-lg sm:p-7">
          <div className="flex items-start gap-3">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-primary/15 text-primary"><WifiOff className="h-6 w-6" /></div>
            <div className="min-w-0 flex-1">
              <h1 className="text-2xl font-black text-foreground">{c.title}</h1>
              <p className="mt-2 text-sm leading-7 text-muted-foreground">{c.subtitle}</p>
            </div>
          </div>
          <div className={`mt-4 flex items-center gap-2 rounded-xl px-3 py-2.5 text-xs font-bold ${online ? "bg-primary/10 text-primary" : "bg-amber-500/10 text-amber-700 dark:text-amber-300"}`}>
            {online ? <Wifi className="h-4 w-4" /> : <WifiOff className="h-4 w-4" />}
            {online ? c.connected : c.offline}
          </div>
          <p className="mt-3 flex items-start gap-2 rounded-xl border border-primary/15 bg-background/60 p-3 text-xs leading-6 text-muted-foreground">
            <InfoIcon />
            <span>{c.install}</span>
          </p>
        </section>

        {groups.map((group) => (
          <section key={group.style} className="space-y-3">
            <div className="flex items-end justify-between gap-3">
              <div>
                <h2 className="text-lg font-black text-foreground">{group.title}</h2>
                <p className="mt-1 text-xs leading-5 text-muted-foreground">{group.subtitle}</p>
              </div>
              <span className={`shrink-0 rounded-full px-2.5 py-1 text-[10px] font-bold ${group.style === "local" ? "bg-emerald-500/10 text-emerald-700 dark:text-emerald-300" : group.style === "partial" ? "bg-amber-500/10 text-amber-700 dark:text-amber-300" : "bg-muted text-muted-foreground"}`}>
                {statusLabel(group.style)}
              </span>
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              {group.items.map((item) => (
                <Card key={item.title} className="flex gap-3 border-border/70 bg-card/85 p-4">
                  <div className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${group.style === "local" ? "bg-emerald-500/10 text-emerald-600" : group.style === "partial" ? "bg-amber-500/10 text-amber-600" : "bg-muted text-muted-foreground"}`}>
                    <item.icon className="h-5 w-5" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <h3 className="text-sm font-bold text-foreground">{item.title}</h3>
                    <p className="mt-1 text-xs leading-6 text-muted-foreground">{item.description}</p>
                  </div>
                </Card>
              ))}
            </div>
          </section>
        ))}

        <Card className="border-amber-500/25 bg-amber-500/[0.06] p-4">
          <div className="flex items-start gap-2">
            <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-amber-600" />
            <div>
              <h2 className="text-sm font-black text-foreground">{c.importantTitle}</h2>
              <p className="mt-1 text-xs leading-6 text-muted-foreground">{c.important}</p>
            </div>
          </div>
        </Card>

        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          <Link to="/#offline-camera-studio" className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-primary px-4 py-3 text-sm font-bold text-primary-foreground shadow-md transition hover:-translate-y-0.5">
            <Camera className="h-4 w-4" />{c.goCamera}
          </Link>
          <Link to="/#offline-reference" className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl border border-primary/25 bg-card px-4 py-3 text-sm font-bold text-foreground transition hover:border-primary/50">
            <Database className="h-4 w-4" />{c.goReference}
          </Link>
          <Link to="/المزيد" className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl border border-border bg-card px-4 py-3 text-sm font-bold text-foreground transition hover:border-primary/40">
            <ArrowLeft className="h-4 w-4" />{c.allFeatures}
          </Link>
        </div>
      </main>
    </div>
  );
}

function InfoIcon() {
  return <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-primary" />;
}
