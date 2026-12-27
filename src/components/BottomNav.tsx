import { useLocation, useNavigate } from "react-router-dom";
import { ScanLine, Bot, Moon, Gift, Grid3x3 } from "lucide-react";
import { useLanguage } from "@/contexts/LanguageContext";

const BottomNav = () => {
  const { lang, t } = useLanguage();
  const location = useLocation();
  const navigate = useNavigate();

  const l = {
    scan: t("navHome"),
    ai: t("navAssistant"),
    islam: t("navIslam"),
    rewards: t("navRewards"),
    more: t("navMore"),
  };

  const tabs = [
    { path: "/", icon: ScanLine, label: l.scan },
    { path: "/المرافق-الذكي", icon: Bot, label: lang === "ar" ? "المرافق الذكي" : lang === "fr" ? "Compagnon intelligent" : lang === "en" ? "Smart Companion" : l.ai },
    { path: "/خدمات-إسلامية", icon: Moon, label: l.islam },
    { path: "/المكافآت", icon: Gift, label: l.rewards },
    { path: "/المزيد", icon: Grid3x3, label: l.more },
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
