import { useLocation, useNavigate } from "react-router-dom";
import { ScanLine, BookOpen, ShieldQuestion, FileText, LayoutGrid } from "lucide-react";
import { useLanguage } from "@/contexts/LanguageContext";

const BottomNav = () => {
  const { lang } = useLanguage();
  const location = useLocation();
  const navigate = useNavigate();

  const labels = {
    ar: { scan: "الفحص", learn: "تعليم", why: "لماذا؟", blog: "مقالات", ingredients: "المكونات" },
    fr: { scan: "Analyse", learn: "Éducation", why: "Pourquoi?", blog: "Blog", ingredients: "Ingrédients" },
    en: { scan: "Scan", learn: "Learn", why: "Why?", blog: "Blog", ingredients: "Ingredients" },
  };

  const l = labels[lang];

  const tabs = [
    { path: "/", icon: ScanLine, label: l.scan },
    { path: "/education", icon: BookOpen, label: l.learn },
    { path: "/why-inspect", icon: ShieldQuestion, label: l.why },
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
