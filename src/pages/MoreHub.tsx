import { Helmet } from "react-helmet-async";
import { Link } from "react-router-dom";
import AppHeader from "@/components/AppHeader";
import { Card } from "@/components/ui/card";
import { useLanguage } from "@/contexts/LanguageContext";
import {
  Bell, Trophy, Gift, MapPin, Moon, History, Users, Crown,
  BookOpen, LayoutGrid, Heart, Bot, Sparkles, BarChart3, FileText, ShoppingBasket, WifiOff, Apple
} from "lucide-react";

const MoreHub = () => {
  const { lang } = useLanguage();
  const isAr = lang === "ar";
  const isFr = lang === "fr";
  const dir = isAr || lang === "ur" || lang === "fa" || lang === "he" ? "rtl" : "ltr";

  const T = {
    title: isAr ? "المزيد" : isFr ? "Plus" : "More",
    heading: isAr ? "المزيد من المميزات" : isFr ? "Plus de fonctionnalités" : "More Features",
    smartAlerts: isAr ? "التنبيهات الذكية" : isFr ? "Alertes intelligentes" : "Smart Alerts",
    smartAlertsDesc: isAr ? "سنُعلِمك عند تحديث مكونات منتج فحصته سابقاً" : isFr ? "Nous vous informerons lorsque les ingrédients d'un produit changent" : "We'll notify you when a scanned product's ingredients change",
    stats: isAr ? "الإحصائيات" : isFr ? "Statistiques" : "Statistics",
    statsDesc: isAr ? "شاهد عدد المنتجات التي فحصتها وأكثرها بحثاً" : isFr ? "Voyez combien de produits vous avez scannés" : "See how many products you've scanned",
    view: isAr ? "عرض" : isFr ? "Voir" : "View",
    daily: isAr ? "المفاجآت اليومية" : isFr ? "Surprises quotidiennes" : "Daily Surprises",
    dailyDesc: isAr ? "عجلة حظ، شارات نادرة، ومحتوى حصري كل يوم" : isFr ? "Roue de la chance, badges rares et contenu exclusif" : "Wheel of luck, rare badges and exclusive daily content",
    open: isAr ? "فتح" : isFr ? "Ouvrir" : "Open",
  };

  const items = [
    { to: "/خدمات-إسلامية", icon: Moon, label: isAr ? "الخدمات الإسلامية" : isFr ? "Services islamiques" : "Islamic Services", color: "bg-emerald-500" },
    { to: "/دليل-الحلال-حولك", icon: MapPin, label: isAr ? "دليل الحلال" : isFr ? "Guide halal" : "Halal Directory", color: "bg-blue-500" },
    { to: "/المكافآت", icon: Gift, label: isAr ? "المكافآت والتحديات" : isFr ? "Récompenses et défis" : "Rewards & Challenges", color: "bg-pink-500" },
    { to: "/النقاط", icon: Trophy, label: isAr ? "النقاط والإنجازات" : isFr ? "Points et succès" : "Points & Achievements", color: "bg-yellow-500" },
    { to: "/المجتمع", icon: Users, label: isAr ? "المجتمع" : isFr ? "Communauté" : "Community", color: "bg-indigo-500" },
    { to: "/سجل-الفحص", icon: History, label: isAr ? "سجل الفحص" : isFr ? "Historique" : "Scan History", color: "bg-purple-500" },
    { to: "/المفضلة", icon: Heart, label: isAr ? "المفضلة" : isFr ? "Favoris" : "Favorites", color: "bg-red-500" },
    { to: "/قائمة-المكونات", icon: LayoutGrid, label: isAr ? "موسوعة المكونات" : isFr ? "Ingrédients" : "Ingredients", color: "bg-teal-500" },
    { to: "/education", icon: BookOpen, label: isAr ? "تعليم الحلال" : isFr ? "Éducation halal" : "Halal Education", color: "bg-orange-500" },
    { to: "/مقالات", icon: FileText, label: isAr ? "المقالات" : isFr ? "Articles" : "Articles", color: "bg-cyan-500" },
    { to: "/المرافق-الذكي", icon: Bot, label: isAr ? "المرافق الذكي" : isFr ? "Compagnon intelligent" : "Smart Companion", color: "bg-violet-500" },
    { to: "/سلة-الحلال", icon: ShoppingBasket, label: isAr ? "سلة الحلال الذكية" : isFr ? "Panier halal intelligent" : "Smart Halal Basket", color: "bg-emerald-500" },
    { to: "/الاشتراك", icon: Crown, label: isAr ? "الاشتراك المميز" : isFr ? "Abonnement Premium" : "Premium", color: "bg-amber-500" },
    { to: "/وضع-دون-إنترنت", icon: WifiOff, label: isAr ? "مركز دون إنترنت" : isFr ? "Mode hors ligne" : "Offline Center", color: "bg-slate-500" },
    { to: "/موسوعة-المشتريات-الحلال", icon: Apple, label: isAr ? "موسوعة المشتريات الحلال" : isFr ? "Guide des courses halal" : "Halal Grocery Guide", color: "bg-lime-600" },
  ];

  return (
    <div className="min-h-screen pb-24" dir={dir}>
      <Helmet><title>{T.title} | HalalCheck AI</title></Helmet>
      <AppHeader />
      <main className="container max-w-lg p-4 space-y-4">
        <h1 className="text-2xl font-bold">{T.heading}</h1>
        <div className="grid grid-cols-3 gap-3">
          {items.map((it) => (
            <Link key={it.to} to={it.to}>
              <Card className="p-3 flex flex-col items-center text-center gap-2 hover:scale-105 transition-transform">
                <div className={`w-12 h-12 rounded-2xl ${it.color} text-white flex items-center justify-center`}>
                  <it.icon className="w-6 h-6" />
                </div>
                <span className="text-xs font-medium leading-tight">{it.label}</span>
              </Card>
            </Link>
          ))}
        </div>

        <Card className="p-4 bg-gradient-to-r from-primary/10 to-accent flex items-center gap-3">
          <Bell className="w-6 h-6 text-primary" />
          <div className="flex-1">
            <p className="font-bold text-sm">{T.smartAlerts}</p>
            <p className="text-xs text-muted-foreground">{T.smartAlertsDesc}</p>
          </div>
        </Card>

        <Card className="p-4 flex items-center gap-3">
          <BarChart3 className="w-6 h-6 text-primary" />
          <div className="flex-1">
            <p className="font-bold text-sm">{T.stats}</p>
            <p className="text-xs text-muted-foreground">{T.statsDesc}</p>
          </div>
          <Link to="/النقاط" className="text-primary text-sm font-semibold">{T.view}</Link>
        </Card>

        <Card className="p-4 flex items-center gap-3">
          <Sparkles className="w-6 h-6 text-primary" />
          <div className="flex-1">
            <p className="font-bold text-sm">{T.daily}</p>
            <p className="text-xs text-muted-foreground">{T.dailyDesc}</p>
          </div>
          <Link to="/المكافآت" className="text-primary text-sm font-semibold">{T.open}</Link>
        </Card>
      </main>
    </div>
  );
};

export default MoreHub;
