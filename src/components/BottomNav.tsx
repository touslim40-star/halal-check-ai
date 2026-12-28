import { useLocation, useNavigate } from "react-router-dom";
import { ScanLine, Bot, Moon, Gift, Grid3x3, ShoppingBasket } from "lucide-react";
import { useLanguage } from "@/contexts/LanguageContext";

const BottomNav = () => {
  const { lang, t } = useLanguage();
  const location = useLocation();
  const navigate = useNavigate();

  const labels = {
    scan: t("navHome"),
    ai: t("navAssistant"),
    islam: t("navIslam"),
    rewards: t("navRewards"),
    basket: lang === "ar" ? "سلتي" : lang === "fr" ? "Panier" : "Basket",
    more: t("navMore"),
  };

  const tabs = [
    { path: "/", icon: ScanLine, label: labels.scan },
    { path: "/المرافق-الذكي", icon: Bot, label: lang === "ar" ? "المرافق الذكي" : lang === "fr" ? "Assistant IA" : "AI companion" },
    { path: "/خدمات-إسلامية", icon: Moon, label: labels.islam },
    { path: "/المكافآت", icon: Gift, label: labels.rewards },
    { path: "/سلة-الحلال", icon: ShoppingBasket, label: labels.basket },
    { path: "/المزيد", icon: Grid3x3, label: labels.more },
  ];

  const isActive = (path: string) =>
    path === "/" ? location.pathname === "/" : location.pathname === path || location.pathname.startsWith(path + "/");

  return (
    <nav
      aria-label={lang === "ar" ? "التنقل الرئيسي" : lang === "fr" ? "Navigation principale" : "Main navigation"}
      className="hc-bottom-nav fixed inset-x-0 bottom-0 z-50 border-t border-border/70 bg-card/90 backdrop-blur-2xl safe-bottom"
    >
      <div className="hc-bottom-nav-scroll mx-auto w-full max-w-3xl overflow-x-auto">
        <div className="mx-auto flex min-w-[348px] items-stretch justify-between gap-1 px-2 py-2 sm:min-w-0 sm:px-4">
        {tabs.map((tab) => {
          const active = isActive(tab.path);
          return (
            <button
              key={tab.path}
              type="button"
              onClick={() => navigate(tab.path)}
              aria-current={active ? "page" : undefined}
              aria-label={tab.label}
              className={`hc-bottom-nav-item group relative flex min-w-0 flex-1 flex-col items-center justify-center gap-1 rounded-2xl px-1 py-2.5 text-center transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-background ${
                active
                  ? "bg-primary/10 text-primary shadow-sm"
                  : "text-muted-foreground hover:bg-muted/70 hover:text-foreground"
              }`}
            >
              <span className={`flex h-7 w-8 items-center justify-center rounded-xl transition-transform duration-200 ${active ? "scale-105" : "group-hover:-translate-y-0.5"}`}>
                <tab.icon aria-hidden="true" className={`h-[21px] w-[21px] shrink-0 ${active ? "stroke-[2.5]" : "stroke-[1.8]"}`} />
              </span>
              <span className="max-w-full truncate whitespace-nowrap text-[10px] font-bold leading-none sm:text-[11px]">
                {tab.label}
              </span>
              {active && <span aria-hidden="true" className="absolute bottom-1 h-0.5 w-5 rounded-full bg-primary" />}
            </button>
          );
        })}
        </div>
      </div>
    </nav>
  );
};

export default BottomNav;
