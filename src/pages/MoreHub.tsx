import { Helmet } from "react-helmet-async";
import { Link } from "react-router-dom";
import AppHeader from "@/components/AppHeader";
import { Card } from "@/components/ui/card";
import {
  Bell, Trophy, Gift, MapPin, Moon, History, Users, Crown,
  BookOpen, LayoutGrid, Heart, Bot, Sparkles, BarChart3, FileText
} from "lucide-react";

const ITEMS = [
  { to: "/خدمات-إسلامية", icon: Moon, label: "الخدمات الإسلامية", color: "bg-emerald-500" },
  { to: "/دليل-الحلال-حولك", icon: MapPin, label: "دليل الحلال", color: "bg-blue-500" },
  { to: "/المكافآت", icon: Gift, label: "المكافآت والتحديات", color: "bg-pink-500" },
  { to: "/النقاط", icon: Trophy, label: "النقاط والإنجازات", color: "bg-yellow-500" },
  { to: "/المجتمع", icon: Users, label: "المجتمع", color: "bg-indigo-500" },
  { to: "/سجل-الفحص", icon: History, label: "سجل الفحص", color: "bg-purple-500" },
  { to: "/المفضلة", icon: Heart, label: "المفضلة", color: "bg-red-500" },
  { to: "/قائمة-المكونات", icon: LayoutGrid, label: "موسوعة المكونات", color: "bg-teal-500" },
  { to: "/education", icon: BookOpen, label: "تعليم الحلال", color: "bg-orange-500" },
  { to: "/مقالات", icon: FileText, label: "المقالات", color: "bg-cyan-500" },
  { to: "/محمد-ai", icon: Bot, label: "محمد AI", color: "bg-violet-500" },
  { to: "/الاشتراك", icon: Crown, label: "الاشتراك المميز", color: "bg-amber-500" },
];

const MoreHub = () => (
  <div className="min-h-screen pb-24" dir="rtl">
    <Helmet><title>المزيد | HalalCheck AI</title></Helmet>
    <AppHeader />
    <main className="container max-w-lg p-4 space-y-4">
      <h1 className="text-2xl font-bold">المزيد من المميزات</h1>
      <div className="grid grid-cols-3 gap-3">
        {ITEMS.map((it) => (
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
          <p className="font-bold text-sm">التنبيهات الذكية</p>
          <p className="text-xs text-muted-foreground">سنُعلِمك عند تحديث مكونات منتج فحصته سابقاً</p>
        </div>
      </Card>

      <Card className="p-4 flex items-center gap-3">
        <BarChart3 className="w-6 h-6 text-primary" />
        <div className="flex-1">
          <p className="font-bold text-sm">الإحصائيات</p>
          <p className="text-xs text-muted-foreground">شاهد عدد المنتجات التي فحصتها وأكثرها بحثاً</p>
        </div>
        <Link to="/النقاط" className="text-primary text-sm font-semibold">عرض</Link>
      </Card>

      <Card className="p-4 flex items-center gap-3">
        <Sparkles className="w-6 h-6 text-primary" />
        <div className="flex-1">
          <p className="font-bold text-sm">المفاجآت اليومية</p>
          <p className="text-xs text-muted-foreground">عجلة حظ، شارات نادرة، ومحتوى حصري كل يوم</p>
        </div>
        <Link to="/المكافآت" className="text-primary text-sm font-semibold">فتح</Link>
      </Card>
    </main>
  </div>
);

export default MoreHub;
