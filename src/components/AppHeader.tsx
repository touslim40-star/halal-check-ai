import { Shield, Moon, Sun, Globe } from "lucide-react";
import { useTheme } from "@/contexts/ThemeContext";
import { useLanguage } from "@/contexts/LanguageContext";
import { Language, languageNames } from "@/i18n/translations";
import { ANALYSIS_LANGUAGES } from "@/lib/analysisLanguages";
import { useState, useRef, useEffect } from "react";
import NotificationBell from "@/components/NotificationBell";
import AccountMenu from "@/components/AccountMenu";

const AppHeader = () => {
  const { theme, toggleTheme } = useTheme();
  const { lang, setLang, t, analysisLanguage, setAnalysisLanguage } = useLanguage();
  const [showLangMenu, setShowLangMenu] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClick = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setShowLangMenu(false);
      }
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setShowLangMenu(false);
    };
    document.addEventListener("mousedown", handleClick);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handleClick);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, []);

  const languages: Language[] = ANALYSIS_LANGUAGES.map((item) => item.code);

  return (
    <header className="hc-app-header sticky top-0 z-50 bg-card/70 backdrop-blur-xl border-b border-border/60 shadow-sm">
      <div className="container flex items-center justify-between py-3">
        <div className="flex items-center gap-2.5">
          <div className="relative w-10 h-10">
            <div className="absolute inset-0 rounded-xl bg-primary/40 blur-md" />
            <div className="hc-header-brand-cube relative w-10 h-10 rounded-xl bg-gradient-to-br from-primary to-emerald-600 shadow-lg shadow-primary/30 flex items-center justify-center">
              <Shield className="w-5 h-5 text-primary-foreground" />
            </div>
          </div>
          <div>
            <span className="block text-base font-bold leading-tight text-foreground">{t("appName")}</span>
            <p className="text-[11px] text-muted-foreground leading-none">{t("appSubtitle")}</p>
          </div>
        </div>

        <div className="flex items-center gap-1">
          <NotificationBell />
          <AccountMenu />

          {/* Language selector */}
          <div className="relative" ref={menuRef}>
            <button
              aria-label={t("changeLanguage")}
              aria-haspopup="true"
              aria-expanded={showLangMenu}
              aria-controls="app-language-menu"
              onClick={() => setShowLangMenu(!showLangMenu)}
              className="hc-chrome-button w-8 h-8 rounded-lg flex items-center justify-center text-muted-foreground hover:text-foreground hover:bg-secondary transition-colors"
              title={t("language")}
            >
              <Globe className="w-4 h-4" />
            </button>
            {showLangMenu && (
              <div id="app-language-menu" className="absolute top-full end-0 mt-1 bg-card border rounded-xl shadow-lg overflow-hidden min-w-[120px] z-50">
                <div className="border-b px-3 py-2 text-[11px] font-bold text-muted-foreground">
                  {t("interfaceLanguage")}
                </div>
                {languages.map((l) => (
                  <button
                    key={l}
                    onClick={() => { setLang(l); setShowLangMenu(false); }}
                    aria-pressed={lang === l}
                    className={`w-full px-3 py-2 text-sm text-start hover:bg-secondary transition-colors ${lang === l ? "text-primary font-semibold bg-primary/5" : "text-foreground"}`}
                  >
                    {languageNames[l]}
                  </button>
                ))}
                <div className="border-y px-3 py-2 text-[11px] font-bold text-muted-foreground">
                  {t("analysisLanguage")}
                </div>
                <div className="max-h-64 overflow-y-auto">
                  {ANALYSIS_LANGUAGES.map((item) => (
                    <button
                      key={item.code}
                      onClick={() => { setAnalysisLanguage(item.code); setShowLangMenu(false); }}
                      aria-pressed={analysisLanguage === item.code}
                      className={`w-full px-3 py-2 text-sm text-start hover:bg-secondary transition-colors ${analysisLanguage === item.code ? "text-primary font-semibold bg-primary/5" : "text-foreground"}`}
                    >
                      <span>{item.native}</span>
                      <span className="ms-2 text-[10px] text-muted-foreground">{item.name}</span>
                      {analysisLanguage === item.code && <span className="float-end text-primary">✓</span>}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Theme toggle */}
          <button
            aria-label={t("toggleTheme")}
            onClick={toggleTheme}
            className="hc-chrome-button w-8 h-8 rounded-lg flex items-center justify-center text-muted-foreground hover:text-foreground hover:bg-secondary transition-colors"
            title={theme === "dark" ? t("lightMode") : t("darkMode")}
          >
            {theme === "dark" ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          </button>
        </div>
      </div>
    </header>
  );
};

export default AppHeader;
