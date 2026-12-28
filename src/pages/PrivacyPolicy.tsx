import AppHeader from "@/components/AppHeader";
import { useLanguage } from "@/contexts/LanguageContext";
import { Helmet } from "react-helmet-async";
import { ShieldCheck, CreditCard, Database, WifiOff } from "lucide-react";

const PrivacyPolicy = () => {
  const { lang } = useLanguage();
  const isAr = lang === "ar";
  const isFr = lang === "fr";
  const title = isAr ? "سياسة الخصوصية وحماية البيانات" : isFr ? "Confidentialité et protection des données" : "Privacy & Data Protection";

  const sections = isAr ? [
    { t: "1. بيانات الحساب وتسجيل الدخول", c: "عند إنشاء حساب قد نعالج البريد الإلكتروني أو رقم الهاتف الذي تختاره، والاسم المعروض واللغة المفضلة ورمز الإحالة. تتم المصادقة وإدارة كلمة المرور عبر Supabase Auth. لا ترسل كلمة المرور إلى فريق الدعم ولا تستخدم كلمة مرور حسابك البنكي هنا." },
    { t: "2. الفحوصات والصور", c: "عند إجراء فحص عبر الإنترنت، قد يُرسل نص المكونات والباركود واسم المنتج والصور التي تختارها إلى وظائف المعالجة ومزوّد الذكاء الاصطناعي ومصادر بيانات المنتجات اللازمة لإنتاج النتيجة. لا ترفع صوراً تحتوي على وثائق شخصية أو بيانات دفع أو أشخاص. لا نزعم أن كل الصور أو طلبات المعالجة تُحذف فوراً؛ فمدة الاحتفاظ لدى الخدمات الخارجية تخضع لإعداداتها وسياساتها." },
    { t: "3. وضع العمل دون إنترنت", c: "مرجع المكونات المحلي يبحث في قائمة نصية صغيرة موجودة داخل التطبيق. النص الذي تلصقه في هذا المرجع يُفحص محلياً ولا يُرسل إلى خادم الفحص. هذه الميزة ليست تحليلاً بالذكاء الاصطناعي ولا تقرأ الصورة تلقائياً؛ الصورة مطلوبة كخطوة تحقق بصرية فقط." },
    { t: "4. البطاقة البنكية والاشتراك", c: "لا تدخل رقم البطاقة أو تاريخ انتهائها أو رمز CVV في صفحات تسجيل الدخول أو داخل حقول HalalCheck AI. عند توفر الدفع، يحوّلك التطبيق إلى صفحة دفع مستضافة لدى مزوّد الدفع (Stripe في التكامل الحالي). يتولى مزوّد الدفع إدخال بيانات البطاقة ومعالجتها. يحتفظ التطبيق بمعرّفات الاشتراك والعميل وحالة الخطة وتاريخ انتهائها للتحقق من المزايا، وليس برقم البطاقة الكامل أو رمز CVV. لا يمكننا ضمان أمان مطلق لأي خدمة؛ تحقق دائماً من نطاق صفحة الدفع قبل إدخال بياناتك." },
    { t: "5. الحماية والوصول", c: "نستخدم صلاحيات وصول على الخادم والتحقق من جلسة المستخدم، وتُمنح المزايا المدفوعة بعد التحقق من إشعار دفع موثّق. هذه الإجراءات تقلل مخاطر الوصول غير المصرح به لكنها لا تجعل أي نظام محصناً تماماً. استخدم كلمة مرور فريدة، واحمِ بريدك الإلكتروني، وسجّل الخروج من الأجهزة المشتركة." },
    { t: "6. التخزين والحقوق", c: "قد تُخزّن بيانات الحساب وسجل الفحوصات والاشتراك لتقديم الميزات المرتبطة بها. لا نذكر مدة حذف موحدة لكل نوع بيانات لأن ذلك يختلف حسب قاعدة البيانات ومزوّد الخدمة والالتزامات القانونية. لطلب الوصول إلى بياناتك أو تصحيحها أو حذفها، تواصل معنا عبر صفحة «اتصل بنا»." },
    { t: "7. التغييرات والتواصل", c: "قد تتغير هذه السياسة عند إضافة مزوّد أو ميزة جديدة. راجع هذه الصفحة قبل استخدام ميزة جديدة، وتواصل معنا عبر صفحة «اتصل بنا» لأي استفسار." },
  ] : isFr ? [
    { t: "1. Compte et connexion", c: "Lors de la création d’un compte, nous pouvons traiter l’adresse e-mail ou le numéro de téléphone choisi, le nom affiché, la langue préférée et le code de parrainage. L’authentification et la gestion du mot de passe sont assurées par Supabase Auth. Ne communiquez jamais votre mot de passe au support et n’utilisez pas le mot de passe de votre banque." },
    { t: "2. Analyses et images", c: "Pour une analyse en ligne, le texte des ingrédients, le code-barres, le nom du produit et les images choisies peuvent être transmis aux fonctions de traitement, au fournisseur d’IA et aux sources de données produit nécessaires. N’envoyez aucune pièce d’identité, donnée de paiement ou photo de personne. Nous ne prétendons pas que toutes les images ou demandes sont supprimées immédiatement ; leur conservation par les services externes dépend de leurs paramètres et politiques." },
    { t: "3. Mode hors ligne", c: "La référence locale recherche certains ingrédients dans une petite base intégrée à l’application. Le texte saisi dans cette référence est traité localement et n’est pas envoyé au serveur d’analyse. Il ne s’agit pas d’une analyse IA et l’image n’est pas automatiquement lue ; elle sert uniquement à une vérification visuelle." },
    { t: "4. Carte bancaire et abonnement", c: "Ne saisissez jamais votre numéro de carte, sa date d’expiration ou le CVV dans les pages de connexion ou les champs HalalCheck AI. Lorsque le paiement est disponible, l’application vous redirige vers une page hébergée par le prestataire de paiement (Stripe dans l’intégration actuelle). Le prestataire collecte et traite les données de carte. L’application conserve les identifiants client et abonnement, l’état de la formule et sa date d’expiration pour vérifier les avantages, pas le numéro complet de carte ni le CVV. Aucun service ne peut garantir une sécurité absolue ; vérifiez le domaine de paiement avant de saisir vos données." },
    { t: "5. Sécurité et accès", c: "Nous appliquons des contrôles d’accès côté serveur et vérifions les sessions. Les avantages payants sont accordés après vérification d’une notification de paiement signée. Ces mesures réduisent les risques sans rendre un système invulnérable. Utilisez un mot de passe unique, protégez votre adresse e-mail et déconnectez-vous des appareils partagés." },
    { t: "6. Conservation et droits", c: "Les données du compte, l’historique des analyses et l’abonnement peuvent être conservés pour fournir les fonctionnalités correspondantes. Nous ne publions pas de durée de suppression unique pour toutes les données, car elle dépend de la base de données, des prestataires et des obligations légales. Pour demander l’accès, la correction ou la suppression de vos données, contactez-nous via la page Contact." },
    { t: "7. Modifications et contact", c: "Cette politique peut évoluer lors de l’ajout d’un prestataire ou d’une fonctionnalité. Consultez cette page avant d’utiliser une nouvelle fonctionnalité et contactez-nous via la page Contact pour toute question." },
  ] : [
    { t: "1. Account and sign-in data", c: "When you create an account, we may process the email address or phone number you choose, display name, preferred language, and referral code. Authentication and password management are handled by Supabase Auth. Never send your password to support or reuse your banking password here." },
    { t: "2. Scans and images", c: "For an online scan, ingredient text, barcode, product name, and images you choose may be sent to processing functions, the AI provider, and product-data sources needed to produce the result. Do not upload identity documents, payment data, or photos of people. We do not claim that every image or processing request is deleted immediately; retention by external services depends on their settings and policies." },
    { t: "3. Offline mode", c: "The local ingredient reference searches a small text database bundled with the app. Text pasted into this reference is processed locally and is not sent to the scan server. This is not an AI analysis and the photo is not automatically read; it is only a visual confirmation step." },
    { t: "4. Bank cards and subscriptions", c: "Do not enter your card number, expiry date, or CVV on HalalCheck AI sign-in pages or in app fields. When payments are available, the app redirects you to a payment-provider-hosted page (Stripe in the current integration). The provider collects and processes card details. The app stores customer and subscription identifiers, plan status, and expiry date to verify access—not the full card number or CVV. No service can promise absolute security; always verify the checkout domain before entering payment details." },
    { t: "5. Security and access", c: "We use server-side access controls and verify user sessions. Paid features are granted only after a signed payment notification is verified. These measures reduce unauthorized-access risks but cannot make any system completely immune. Use a unique password, protect your email account, and sign out from shared devices." },
    { t: "6. Storage and your rights", c: "Account data, scan history, and subscription records may be stored to provide related features. We do not state one deletion period for every data type because retention depends on the database, service providers, and legal obligations. To request access, correction, or deletion, contact us through the Contact page." },
    { t: "7. Changes and contact", c: "This policy may change when a new provider or feature is introduced. Review this page before using a new feature, and contact us through the Contact page with privacy questions." },
  ];

  return (
    <div className="min-h-screen bg-background">
      <Helmet>
        <title>{title} | HalalCheck AI</title>
        <meta name="description" content={isAr ? "تعرف على كيفية تعامل HalalCheck AI مع بيانات الحساب والصور والاشتراكات والمدفوعات." : isFr ? "Découvrez comment HalalCheck AI traite les données de compte, les images, les abonnements et les paiements." : "Learn how HalalCheck AI handles account data, images, subscriptions, and payments."} />
      </Helmet>
      <AppHeader />
      <main className="container max-w-3xl pb-24 pt-8 space-y-5 px-4">
        <div className="rounded-3xl border border-primary/20 bg-gradient-to-br from-primary/10 via-card to-emerald-500/5 p-6 text-center">
          <div className="mx-auto mb-3 flex h-14 w-14 items-center justify-center rounded-2xl bg-primary/10 text-primary">
            <ShieldCheck className="h-7 w-7" />
          </div>
          <h1 className="text-2xl font-black text-foreground">{title}</h1>
          <p className="mt-2 text-sm leading-6 text-muted-foreground">
            {isAr ? "نوضح هنا ما الذي يُرسل، وما الذي يبقى محلياً، وكيف تتم معالجة الدفع." : isFr ? "Nous expliquons ce qui est transmis, ce qui reste local et comment les paiements sont traités." : "This page explains what is transmitted, what stays local, and how payments are handled."}
          </p>
        </div>
        <div className="grid gap-3 sm:grid-cols-3">
          {[
            { icon: Database, label: isAr ? "بيانات الحساب" : isFr ? "Compte" : "Account data" },
            { icon: CreditCard, label: isAr ? "الدفع لدى المزود" : isFr ? "Paiement chez le prestataire" : "Provider-hosted payments" },
            { icon: WifiOff, label: isAr ? "مرجع محلي" : isFr ? "Référence locale" : "Local reference" },
          ].map(({ icon: Icon, label }) => <div key={label} className="flex items-center justify-center gap-2 rounded-2xl border bg-card p-3 text-xs font-semibold"><Icon className="h-4 w-4 text-primary" />{label}</div>)}
        </div>
        {sections.map((section) => (
          <section key={section.t} className="rounded-2xl border bg-card p-5">
            <h2 className="mb-2 font-bold text-foreground">{section.t}</h2>
            <p className="text-sm leading-7 text-muted-foreground">{section.c}</p>
          </section>
        ))}
        <p className="text-center text-xs leading-6 text-muted-foreground">
          {isAr ? "ملاحظة: هذه صفحة توضيحية للتطبيق وليست ضماناً ضد جميع المخاطر أو بديلاً عن إعدادات الخصوصية لدى مزوّدي الخدمة." : isFr ? "Remarque : cette page est informative et ne garantit pas l’absence de tout risque ni ne remplace les politiques des prestataires." : "Note: this is an app-level explanation, not a guarantee against all risks or a substitute for provider privacy settings."}
        </p>
      </main>
    </div>
  );
};

export default PrivacyPolicy;
