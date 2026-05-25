import { useLocation, useNavigate } from "react-router-dom";
import { ScanLine, BookOpen, Bot, FileText, LayoutGrid } from "lucide-react";
import { useLanguage } from "@/contexts/LanguageContext";

const BottomNav = () => {
  const { lang } = useLanguage();
  const location = useLocation();
  const navigate = useNavigate();

  const labels = {
    ar: { scan: "الفحص", ai: "محمد AI", learn: "تعليم", blog: "مقالات", ingredients: "المكونات" },
    fr: { scan: "Analyse", ai: "Mohammed AI", learn: "Éducation", blog: "Blog", ingredients: "Ingrédients" },
    en: { scan: "Scan", ai: "Mohammed AI", learn: "Learn", blog: "Blog", ingredients: "Ingredients" },
  };

  const l = labels[lang];

  const tabs = [
    { path: "/", icon: ScanLine, label: l.scan },
    { path: "/محمد-ai", icon: Bot, label: l.ai },
    { path: "/education", icon: BookOpen, label: l.learn },
    { path: "/مقالات", icon: FileText, label: l.blog },
    { path: "/قائمة-المكونات", icon: LayoutGrid, label: l.ingredients },
  ];

  return (
    <nav className="fixed bottom-0 inset-x-0 z-50 bg-card/95 backdrop-blur-md border-t safe-bottom">
      <div className="container max-w-lg flex items-center justify-around py-2.5">
        {tabs.map((tab) => {
          const active = location.pathname === tab.path;
          return (
            <button
              key={tab.path}
              onClick={() => navigate(tab.path)}
              className={`flex flex-col items-center gap-1 px-3 py-2 rounded-xl transition-all ${
                active ? "text-primary bg-primary/10" : "text-muted-foreground hover:text-foreground"
              }`}
            >
              <tab.icon className={`w-6 h-6 ${active ? "text-primary" : ""}`} />
              <span className="text-[11px] font-semibold">{tab.label}</span>
            </button>
          );
        })}
      </div>
    </nav>
  );
};

export default BottomNav;
