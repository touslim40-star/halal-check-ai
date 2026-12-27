import { useLocation, useNavigate } from "react-router-dom";
import { ScanLine, Bot, Moon, Gift, Grid3x3, ShoppingBasket } from "lucide-react";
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
    { path: "/سلة-الحلال", icon: ShoppingBasket, label: lang === "ar" ? "سلتي" : lang === "fr" ? "Mon panier" : "My basket" },
    { path: "/المزيد", icon: Grid3x3, label: l.more },
  ];

  return (
    <nav className="fixed bottom-0 inset-x-0 z-50 bg-card/95 backdrop-blur-md border-t safe-bottom">
      <div className="container max-w-lg flex items-center justify-between gap-0.5 px-1 py-2">
        {tabs.map((tab) => {
          const active = location.pathname === tab.path;
          return (
            <button
              key={tab.path}
              onClick={() => navigate(tab.path)}
              className={`flex min-w-0 flex-1 flex-col items-center gap-1 rounded-xl px-0.5 py-2 transition-all ${
                active ? "text-primary bg-primary/10" : "text-muted-foreground hover:text-foreground"
              }`}
            >
              <tab.icon className={`h-5 w-5 shrink-0 ${active ? "text-primary" : ""}`} />
              <span className="max-w-full truncate whitespace-nowrap text-[9px] font-semibold leading-none sm:text-[10px]">{tab.label}</span>
            </button>
          );
        })}
      </div>
    </nav>
  );
};

export default BottomNav;
